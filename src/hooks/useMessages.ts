import { useSetRecoilState } from "recoil"
import { messageAtomFamily } from "../recoil/atoms/messagesAtom"
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import type { Message, MessagesResponse } from "../utils/types";
import { messageService } from "../services/messageService";
import { useEffect } from "react";



/**
 * Custom hook for infinite scrolling messages with TanStack Query
 * 
 * How it works:
 * 1. Initial load: Fetches page 1 (most recent 50 messages)
 * 2. When user scrolls to top: Fetches page 2 (next older 50 messages)
 * 3. Continues loading older messages as user scrolls
 * 
 * TanStack Query manages:
 * - Caching of all loaded pages
 * - Automatic deduplication of requests
 * - Background refetching
 * - Loading states
 */
export const useInfiniteMessages = (conversationId: number) => {
    const setMessages = useSetRecoilState(messageAtomFamily(conversationId));
    const queryClient = useQueryClient();

    const query = useInfiniteQuery({
        queryKey: ['messages', conversationId],

        /**
         * Fetch function for each page
         * pageParam starts at 1 (most recent messages)
         */
        queryFn: ({ pageParam = 1 }) =>
            messageService.getMessages(conversationId, pageParam, 50),

        /**
         * Determines the next page to fetch when scrolling up
         * Returns undefined when no more older messages exist
         */
        getNextPageParam: (lastPage) => {
            if (lastPage.pagination.has_older) {
                return lastPage.pagination.current_page + 1;
            }
            return undefined;
        },
        enabled: !!conversationId,

        /**
         * Configuration options
         */
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        staleTime: 1000 * 60 * 5,
    });

    /**
     * Sync TanStack Query cache with Recoil state
     * This flattens all pages into a single array
     */
    useEffect(() => {

        if (query.data) {
            // Flatten all pages into a single array
            // Pages are ordered: [newest page, older page, oldest page]
            // Each page has messages in chronological order (oldest to newest)
            // So we need to reverse the pages array
            const allMessages: Message[] = [];

            // Iterate pages in reverse (oldest page first)
            for (let i = query.data.pages.length - 1; i >= 0; i--) {
                allMessages.push(...(query.data.pages[i] as MessagesResponse).messages);
            }

            // Update Recoil state
            setMessages(allMessages);
        }
    }, [query.data, setMessages]);

    return {
        ...query,
        queryClient,
        messages: query.data?.pages.flatMap(page => (page as MessagesResponse).messages) || [],
        hasOlderMessages: query.hasNextPage,
    };
};