import { useEffect, useRef } from "react";
import { useSocketContext } from "../../providers/SocketProvider";
import { useSetRecoilState } from "recoil";
import { messageAtomFamily } from "../../recoil/atoms/messagesAtom";
import { useMutation } from "@tanstack/react-query";

export const useChatSocket = (conversationId: number) => {
    const { chatSocket, connectChatSocket, disconnectChatSocket } = useSocketContext();
    const socketRef = useRef<WebSocket | null>(chatSocket);
    const setMessages = useSetRecoilState(messageAtomFamily(conversationId));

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
                        console.log("Typing indicator:", payload);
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
    }, [chatSocket]);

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

    return { sendMessage };
};