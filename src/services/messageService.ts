import api from "../interceptors/axiosInterceptor";
import type { MessagesResponse } from "../utils/types";

export const messageService = {
    getMessages: async (conversationId: number, page = 1, pageSize = 50): Promise<MessagesResponse> => {
        const res = await api.get(`/chat/conversations/${conversationId}/messages/?page=${page}`);
        return res.data;
    },
};