import api from "../interceptors/axiosInterceptor";
import type { MessagesResponse } from "../utils/types";

export const messageService = {
    /**
     * Fetch messages using cursor-based pagination
     *
     * @param conversationId - The conversation ID
     * @param cursor - Last message ID from previous batch
     * @param pageSize - Number of messages per request
     */
    getMessages: async (
        conversationId: number,
        cursor?: number,
        pageSize = 50
    ): Promise<MessagesResponse> => {

        const params = new URLSearchParams({
            page_size: pageSize.toString(),
        });

        if (cursor) {
            params.append("cursor", cursor.toString());
        }

        const res = await api.get(
            `/chat/conversations/${conversationId}/messages/?${params.toString()}`
        );

        return res.data;
    },
};