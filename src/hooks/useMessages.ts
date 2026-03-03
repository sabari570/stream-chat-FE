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
         * pageParam is now the cursor (last message ID)
         */
        queryFn: ({ pageParam }) =>
            messageService.getMessages(conversationId, pageParam, 50),

        /**
         * Use next_cursor from backend
         */
        getNextPageParam: (lastPage) => {
            if (lastPage.pagination.has_older) {
                return lastPage.pagination.next_cursor;
            }
            return undefined;
        },

        enabled: !!conversationId,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        staleTime: 1000 * 60 * 5,
    });

    /**
     * Flatten pages safely
     * Pages already come in chronological order
     * We just merge older pages first
     */
    useEffect(() => {
        if (query.data) {
            const allMessages: Message[] = [];

            // Oldest page first
            for (let i = query.data.pages.length - 1; i >= 0; i--) {
                allMessages.push(...query.data.pages[i].messages);
            }

            setMessages(allMessages);
        }
    }, [query.data, setMessages]);

    return {
        ...query,
        queryClient,
        messages:
            query.data?.pages
                .slice()
                .reverse()
                .flatMap(page => page.messages) || [],
        hasOlderMessages: query.hasNextPage,
    };
};