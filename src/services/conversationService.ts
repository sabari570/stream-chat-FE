import api from "../interceptors/axiosInterceptor";
import type { Conversation, ConversationResponse, SearchUsersResponse } from "../utils/types";

export const conversationService = {
    getConversations: async (): Promise<ConversationResponse> => {
        const res = await api.get("/chat/conversations/");
        return res.data;
    },

    searchUsers: async (query: string, page = 1, pageSize = 20): Promise<SearchUsersResponse> => {
        const res = await api.get(`/auth/users/search/`, {
            params: {
                username: query,
                page,
                page_size: pageSize,
            },
        });
        return res.data;
    },

    createConversation: async (participantId: number): Promise<{
        message: string;
        conversation: Conversation;
        created: boolean;
    }> => {
        const res = await api.post("/chat/conversations/create/", {
            participant_id: participantId,
        });
        return res.data;
    }
}