import { useSetRecoilState } from "recoil"
import { messageAtomFamily } from "../recoil/atoms/messagesAtom"
import { useQuery } from "@tanstack/react-query";
import type { MessagesResponse } from "../utils/types";
import { messageService } from "../services/messageService";

export const useMessages = (conversationId: number) => {
    const setMessages = useSetRecoilState(messageAtomFamily(conversationId));

    return useQuery<MessagesResponse>({
        queryKey: ["messages", conversationId],
        queryFn: () => messageService.getMessages(conversationId),
        refetchOnWindowFocus: false,
        onSuccess: (data) => {
            setMessages(data.messages);
        }
    });
}