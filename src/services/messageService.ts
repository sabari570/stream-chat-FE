import api from "../interceptors/axiosInterceptor";
import type { MessagesResponse } from "../utils/types";

export const messageService = {
    getMessages: async (conversationId: number, page = 1): Promise<MessagesResponse> => {
        const res = await api.get(`/chat/conversations/${conversationId}/messages/?page=${page}`);
        return res.data;
    },

    //     sendMessage: async (conversationId: number, content: string): Promise<Message> => {
    //     const res = await api.post(`/chat/messages/${conversationId}/send/`, { content });
    //     return res.data;
    //   },
};