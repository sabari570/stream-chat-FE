import { useEffect, useRef, useState } from "react";
import { useSocketContext } from "../../providers/SocketProvider";
import { useResetRecoilState, useSetRecoilState } from "recoil";
import { messageAtomFamily } from "../../recoil/atoms/messagesAtom";
import { useMutation } from "@tanstack/react-query";
import { typingUsersAtomFamily } from "../../recoil/atoms/typingAtom";
import { useChatCacheUpdater } from "../useChatCacheUpdater";
import { recordingUsersAtomFamily } from "../../recoil/atoms/recordingUsersAtom";

export const useChatSocket = (conversationId: number) => {
    const { chatSocket, connectChatSocket, disconnectChatSocket } = useSocketContext();
    const socketRef = useRef<WebSocket | null>(chatSocket);
    const [isConnected, setIsConnected] = useState(false);
    const setMessages = useSetRecoilState(messageAtomFamily(conversationId));
    const setTypingUsers = useSetRecoilState(typingUsersAtomFamily(conversationId));
    const setRecordingUsers = useSetRecoilState(recordingUsersAtomFamily(conversationId));
    const resetRecordingUsers = useResetRecoilState(recordingUsersAtomFamily(conversationId));

    // Initializing cache updater
    const messageCacheUpdater = useChatCacheUpdater(conversationId);

    useEffect(() => {
        socketRef.current = chatSocket;
        setIsConnected(chatSocket?.readyState === WebSocket.OPEN);
    }, [chatSocket]);

    const sendMessageMutation = useMutation({
        mutationFn: async (payload: any) => {
            socketRef.current?.send(JSON.stringify(payload));
        },
    });

    // --- For resetting the typing users list --
    const resetTypingUsers = useResetRecoilState(
        typingUsersAtomFamily(conversationId)
    );

    // --- Connect on mount ---
    useEffect(() => {
        const url = `chat/${conversationId}/`;
        connectChatSocket(url);
        return () => {
            socketRef.current?.send(JSON.stringify({
                type: "inactive_conversation",
                conversation_id: conversationId,
            }));
            disconnectChatSocket();
        };
    }, [conversationId]);

    // Handle typing indication updates
    const handleTypingEvent = (payload: {
        user_id: number;
        username: string;
        is_typing: boolean;
        timestamp: string;
    }) => {
        setTypingUsers((prev) => {
            if (payload.is_typing) {
                const exists = prev.some(u => u.user_id === payload.user_id);
                if (exists) {
                    // Update timestamp if already exists
                    return prev.map(u =>
                        u.user_id === payload.user_id
                            ? { ...u, timestamp: payload.timestamp }
                            : u
                    );
                }

                // Add new typing user
                return [...prev, {
                    user_id: payload.user_id,
                    username: payload.username,
                    timestamp: payload.timestamp
                }];
            } else {
                // Remove user from typing list
                return prev.filter(u => u.user_id !== payload.user_id);
            }
        })
    }

    // Handle recording event updates
    const handleRecordingEvent = (payload: {
        user_id: number;
        username: string;
        is_recording: boolean;
        timestamp: string;
    }) => {
        setRecordingUsers((prev) => {
            if (payload.is_recording) {
                const exists = prev.some(u => u.user_id === payload.user_id);

                if (exists) {
                    return prev.map(u =>
                        u.user_id === payload.user_id
                            ? { ...u, timestamp: payload.timestamp }
                            : u
                    );
                }

                return [
                    ...prev,
                    {
                        user_id: payload.user_id,
                        username: payload.username,
                        timestamp: payload.timestamp,
                    },
                ];
            } else {
                return prev.filter(u => u.user_id !== payload.user_id);
            }
        });
    };

    // --- Event listeners ---
    // Handles incoming messages and connection status
    useEffect(() => {
        if (!chatSocket) return;

        const handleOpen = () => {
            setIsConnected(true);

            // Tell backend user is viewing this conversation
            chatSocket?.send(JSON.stringify({
                type: "active_conversation",
                conversation_id: conversationId,
            }));
        };

        const handleClose = () => {

            // Tell backend user left this conversation
            chatSocket?.send(JSON.stringify({
                type: "inactive_conversation",
                conversation_id: conversationId,
            }));
            resetTypingUsers();
            resetRecordingUsers();
            setIsConnected(false);
        };

        const handleMessage = (event: MessageEvent) => {
            try {
                const data = JSON.parse(event.data);
                const { type, data: payload } = data;

                switch (type) {
                    case "presence_update":
                        console.log("Presence update:", payload);
                        setTypingUsers(payload.typing_users || []);
                        setRecordingUsers(payload.recording_users || []);
                        break;
                    case "message":
                        setMessages((prev) => {
                            if (prev.some((m) => m.id === payload.id)) return prev;
                            return [...prev, payload];
                        });
                        messageCacheUpdater.handleIncomingMessage(payload);
                        break;

                    case "message_sent":
                        setMessages((prev) =>
                            prev.map((msg) =>
                                msg.temp_id === payload.temp_id
                                    ? { ...msg, id: payload.message_id, status: "SENT" }
                                    : msg
                            )
                        );
                        messageCacheUpdater.handleMessageSent(payload.temp_id, payload.message_id);
                        break;

                    case "delivered":
                        setMessages((prev) =>
                            prev.map((msg) =>
                                msg.id === payload.message_id
                                    ? { ...msg, status: "DELIVERED" }
                                    : msg
                            )
                        );
                        messageCacheUpdater.handleMessageDelivered(payload.message_id);
                        break;

                    case "read_bulk":
                        setMessages(prev =>
                            prev.map(m =>
                                payload.message_ids.includes(m.id)
                                    ? { ...m, status: "READ", readAt: payload.read_at }
                                    : m
                            )
                        );
                        messageCacheUpdater.handleBulkRead(payload.message_ids);
                        break;

                    case "typing":
                        handleTypingEvent(payload);
                        break;

                    case "recording_indicator":
                        handleRecordingEvent(payload);
                        break;

                    case "bulk_delivered":
                        setMessages(prev =>
                            prev.map(m =>
                                payload.message_ids.includes(m.id)
                                    ? { ...m, status: "DELIVERED", deliveredAt: payload.delivered_at }
                                    : m
                            )
                        );
                        messageCacheUpdater.handleBulkDelivered(payload.message_ids);
                        break;

                    case "message_edited":
                        setMessages((prev) =>
                            prev.map((m) => (m.id === payload.id ? payload : m))
                        );
                        messageCacheUpdater.handleMessageEdited(payload);
                        break;

                    case "messages_deleted":
                        const ids = Array.isArray(payload.message_ids) ? payload.message_ids : [];
                        if (ids.length === 0) return;
                        setMessages((prev) =>
                            prev.map((m) =>
                                ids.includes(m.id)
                                    ? {
                                        ...m,
                                        content: "This message was deleted",
                                        deleted: true,
                                    }
                                    : m
                            )
                        );
                        messageCacheUpdater.handleMessagesDeleted(ids);
                        break;

                    default:
                        console.warn("Unknown event type:", type);
                }
            } catch (error) {
                console.error("Failed to parse message:", error);
            }
        };

        // Add event listeners
        chatSocket.addEventListener('open', handleOpen);
        chatSocket.addEventListener('close', handleClose);
        chatSocket.addEventListener('message', handleMessage);
        chatSocket.addEventListener('error', (e) => console.error("Chat socket error:", e));

        // Check initial state
        if (chatSocket.readyState === WebSocket.OPEN) {
            setIsConnected(true);
        }

        return () => {
            chatSocket.removeEventListener('open', handleOpen);
            chatSocket.removeEventListener('close', handleClose);
            chatSocket.removeEventListener('message', handleMessage);
        };
    }, [chatSocket, setMessages, setTypingUsers, setRecordingUsers]);

    const sendMessage = (content: string) => {
        const temp_id = `temp-${Date.now()}`;
        const messagePayload = {
            type: "send_message",
            content,
            message_type: "TEXT",
            temp_id,
        };
        sendMessageMutation.mutate(messagePayload);
    };

    const sendTypingEvent = (isTyping: boolean) => {
        if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
            console.warn("WebSocket not connected, cannot send typing event");
            return;
        }

        const payload = {
            type: isTyping ? "typing_start" : "typing_stop",
        };

        try {
            socketRef.current.send(JSON.stringify(payload));
        } catch (error) {
            console.error("Failed to send typing event:", error);
        }
    }

    const sendRecordingEvent = (isRecording: boolean) => {
        if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
            console.warn("WebSocket not connected, cannot send recording event");
            return;
        }

        const payload = {
            type: isRecording ? "recording_start" : "recording_stop",
        };

        try {
            socketRef.current.send(JSON.stringify(payload));
        } catch (error) {
            console.error("Failed to send recording event:", error);
        }
    }

    return {
        sendMessage,
        sendTypingEvent,
        sendRecordingEvent,
        isConnected,
    };
};