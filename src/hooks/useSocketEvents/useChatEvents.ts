import { useEffect, useRef } from "react";
import { useSocketContext } from "../../providers/SocketProvider";
import { useSetRecoilState } from "recoil";
import { messageAtomFamily } from "../../recoil/atoms/messagesAtom";
import { useMutation } from "@tanstack/react-query";
import { typingUsersAtomFamily } from "../../recoil/atoms/typingAtom";

export const useChatSocket = (conversationId: number) => {
    const { chatSocket, connectChatSocket, disconnectChatSocket } = useSocketContext();
    const socketRef = useRef<WebSocket | null>(chatSocket);
    const setMessages = useSetRecoilState(messageAtomFamily(conversationId));
    const setTypingUsers = useSetRecoilState(typingUsersAtomFamily(conversationId));

    const sendMessageMutation = useMutation({
        mutationFn: async (payload: any) => {
            socketRef.current?.send(JSON.stringify(payload));
        },
    });

    // --- Connect on mount ---
    useEffect(() => {
        const url = `chat/${conversationId}/`;
        connectChatSocket(url);
        return () => {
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

    // Handling incoming events
    useEffect(() => {
        if (!chatSocket) return;
        socketRef.current = chatSocket;

        chatSocket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                const { type, data: payload } = data;

                switch (type) {
                    case "message":
                        // new incoming message
                        console.log("New incoming message: ", payload);
                        setMessages((prev) => {
                            // Avoid duplicates
                            if (prev.some((m) => m.id === payload.id)) return prev;
                            return [...prev, payload];
                        });
                        break;
                    case "message_sent":
                        console.log("Marking message as sent: ", payload);
                        setMessages((prev) =>
                            prev.map((msg) =>
                                msg.temp_id === payload.temp_id
                                    ? { ...msg, id: payload.message_id, status: "SENT" }
                                    : msg
                            )
                        );
                        break;
                    case "delivered":
                        setMessages((prev) =>
                            prev.map((msg) =>
                                msg.id === payload.message_id ? { ...msg, status: "DELIVERED" } : msg
                            )
                        );
                        break;

                    case "read_bulk":
                        setMessages(prev =>
                            prev.map(m =>
                                payload.message_ids.includes(m.id)
                                    ? { ...m, status: "READ", readAt: payload.read_at }
                                    : m
                            )
                        );
                        break;

                    case "typing":
                        // optional: store typing user state somewhere (maybe recoil atom)
                        console.log("Initial typing status:", payload);
                        handleTypingEvent(payload);
                        break;

                    case "bulk_delivered":
                        setMessages(prev =>
                            prev.map(m =>
                                payload.message_ids.includes(m.id)
                                    ? { ...m, status: "DELIVERED", deliveredAt: payload.delivered_at }
                                    : m
                            )
                        );
                        break;

                    case "message_edited":
                        console.log("Message edited: ", payload);
                        setMessages((prev) =>
                            prev.map((m) => (m.id === payload.id ? payload : m))
                        );
                        break;

                    case "messages_deleted":
                        console.log("Messages deleted: ", payload);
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

                        break;

                    default:
                        console.warn("Unknown event type:", type);
                }
            } catch (error) {
                console.error("Failed to parse message:", error);
            }
        };

        chatSocket.onerror = (e) => console.error("Chat socket error:", e);
        chatSocket.onclose = () => console.warn("Chat socket closed");

        return () => {
            chatSocket.onmessage = null;
        };
    }, [chatSocket, setMessages, setTypingUsers]);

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

    return {
        sendMessage,
        sendTypingEvent,
        isConnected: chatSocket?.readyState === WebSocket.OPEN
    };
};