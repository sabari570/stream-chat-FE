import api from "../interceptors/axiosInterceptor";
import type { MessagesResponse } from "../utils/types";

export const messageService = {
    /**
     * Fetch messages for a conversation with pagination
     * 
     * @param conversationId - The conversation ID
     * @param page - Page number (1 = most recent messages)
     * @param pageSize - Number of messages per page
     * @returns Promise with messages and pagination info
     */
    getMessages: async (conversationId: number, page = 1, pageSize = 50): Promise<MessagesResponse> => {
        const res = await api.get(`/chat/conversations/${conversationId}/messages/?page=${page}&page_size=${pageSize}`);
        return res.data;
    },
};