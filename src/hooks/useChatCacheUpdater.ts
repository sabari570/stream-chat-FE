import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import type { Message, MessagesResponse } from "../utils/types";

export const useChatCacheUpdater = (conversationId: number) => {
    const queryClient = useQueryClient();
    const queryKey = ['messages', conversationId];

    /**
     * Updates a single message in the cache by message ID
     */
    const updateMessageInCache = (
        messageId: number,
        updateFn: (message: Message) => Message
    ) => {
        queryClient.setQueryData<InfiniteData<MessagesResponse>>(
            queryKey,
            (oldData) => {
                if (!oldData) return oldData;

                return {
                    ...oldData,
                    pages: oldData.pages.map((page) => ({
                        ...page,
                        messages: page.messages.map((msg) =>
                            msg.id === messageId ? updateFn(msg) : msg
                        ),
                    })),
                };
            }
        );
    };

    /**
     * Updates a message by temp_id (for optimistic updates)
     */
    const updateMessageByTempId = (
        tempId: string,
        updateFn: (message: Message) => Message
    ) => {
        queryClient.setQueryData<InfiniteData<MessagesResponse>>(
            queryKey,
            (oldData) => {
                if (!oldData) return oldData;

                return {
                    ...oldData,
                    pages: oldData.pages.map((page) => ({
                        ...page,
                        messages: page.messages.map((msg) =>
                            msg.temp_id === tempId ? updateFn(msg) : msg
                        ),
                    })),
                };
            }
        );
    };

    /**
     * Adds a new message to the cache (to the first page - most recent)
     */
    const addMessageToCache = (newMessage: Message) => {
        queryClient.setQueryData<InfiniteData<MessagesResponse>>(
            queryKey,
            (oldData) => {
                if (!oldData) {
                    // If no data exists, create initial structure
                    return {
                        pages: [{
                            messages: [newMessage],
                            conversation_id: conversationId,
                            pagination: {
                                current_page: 1,
                                page_size: 50,
                                total_pages: 1,
                                total_messages: 1,
                                has_older: false,
                                has_newer: false,
                            },
                        }],
                        pageParams: [1],
                    };
                }

                // Check if message already exists (prevent duplicates)
                const exists = oldData.pages.some(page =>
                    page.messages.some(msg => msg.id === newMessage.id)
                );

                if (exists) return oldData;

                // Add to the first page (most recent messages)
                // Messages in each page are in chronological order (oldest to newest)
                // So append to the end of the first page's messages array
                const updatedPages = [...oldData.pages];
                const firstPage = updatedPages[0];

                updatedPages[0] = {
                    ...firstPage,
                    messages: [...firstPage.messages, newMessage],
                    pagination: {
                        ...firstPage.pagination,
                        total_messages: firstPage.pagination.total_messages + 1,
                    },
                };

                return {
                    ...oldData,
                    pages: updatedPages,
                };
            }
        );
    };

    /**
     * Handles bulk updates for multiple messages
     */
    const updateMultipleMessages = (
        messageIds: number[],
        updateFn: (message: Message) => Message
    ) => {
        queryClient.setQueryData<InfiniteData<MessagesResponse>>(
            queryKey,
            (oldData) => {
                if (!oldData) return oldData;

                return {
                    ...oldData,
                    pages: oldData.pages.map((page) => ({
                        ...page,
                        messages: page.messages.map((msg) =>
                            messageIds.includes(msg.id) ? updateFn(msg) : msg
                        ),
                    })),
                };
            }
        );
    };

    /**
     * Marks messages as deleted
     */
    const markMessagesAsDeleted = (messageIds: number[]) => {
        updateMultipleMessages(messageIds, (msg) => ({
            ...msg,
            content: 'This message was deleted',
            deleted: true,
        }));
    };

    /**
     * Handle incoming message (received from another user)
     */
    const handleIncomingMessage = (message: Message) => {
        addMessageToCache(message);
    };

    /**
     * Handle message sent confirmation (temp_id -> real id)
     */
    const handleMessageSent = (tempId: string, messageId: number) => {
        updateMessageByTempId(tempId, (msg) => ({
            ...msg,
            id: messageId,
            status: 'SENT',
        }));
    };

    /**
     * Handle message delivered status
     */
    const handleMessageDelivered = (messageId: number) => {
        updateMessageInCache(messageId, (msg) => ({
            ...msg,
            status: 'DELIVERED',
            updated_at: new Date().toISOString(),
        }));
    };

    /**
     * Handle bulk delivered status
     */
    const handleBulkDelivered = (messageIds: number[]) => {
        const timestamp = new Date().toISOString();
        updateMultipleMessages(messageIds, (msg) => ({
            ...msg,
            status: 'DELIVERED',
            updated_at: timestamp,
        }));
    };

    /**
     * Handle message read status
     */
    const handleMessageRead = (messageId: number) => {
        updateMessageInCache(messageId, (msg) => ({
            ...msg,
            status: 'READ',
            updated_at: new Date().toISOString(),
        }));
    };

    /**
     * Handle bulk read status
     */
    const handleBulkRead = (messageIds: number[]) => {
        const timestamp = new Date().toISOString();
        updateMultipleMessages(messageIds, (msg) => ({
            ...msg,
            status: 'READ',
            updated_at: timestamp,
        }));
    };

    /**
     * Handle message edited
     */
    const handleMessageEdited = (editedMessage: Message) => {
        updateMessageInCache(editedMessage.id, () => editedMessage);
    };

    /**
     * Handle messages deleted
     */
    const handleMessagesDeleted = (messageIds: number[]) => {
        markMessagesAsDeleted(messageIds);
    };

    /**
     * Add optimistic message (when sending)
     */
    const addOptimisticMessage = (tempMessage: Message) => {
        addMessageToCache(tempMessage);
    };

    /**
     * Remove optimistic message (on send failure)
     */
    const removeOptimisticMessage = (tempId: string) => {
        queryClient.setQueryData<InfiniteData<MessagesResponse>>(
            queryKey,
            (oldData) => {
                if (!oldData) return oldData;

                return {
                    ...oldData,
                    pages: oldData.pages.map((page) => ({
                        ...page,
                        messages: page.messages.filter((msg) => msg.temp_id !== tempId),
                        pagination: {
                            ...page.pagination,
                            total_messages: page.pagination.total_messages - 1,
                        },
                    })),
                };
            }
        );
    };

    return {
        // Direct cache manipulation
        updateMessageInCache,
        updateMessageByTempId,
        addMessageToCache,
        updateMultipleMessages,
        
        // Event handlersPresenceConsumer
        handleIncomingMessage,
        handleMessageSent,
        handleMessageDelivered,
        handleBulkDelivered,
        handleMessageRead,
        handleBulkRead,
        handleMessageEdited,
        handleMessagesDeleted,
        
        // Optimistic updates
        addOptimisticMessage,
        removeOptimisticMessage,
    };
};
