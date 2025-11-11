import { useQuery } from "@tanstack/react-query"
import type { ConversationResponse } from "../utils/types"
import { conversationService } from "../services/conversationService"

export const useConversations = () => {
    return useQuery<ConversationResponse>({
        queryKey: ["conversations"],
        queryFn: conversationService.getConversations,
        refetchOnWindowFocus: false,
    })
}