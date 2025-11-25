import React, { useCallback, useEffect, useRef } from "react";
import { useRecoilValue, useSetRecoilState } from "recoil";
import { editingMessageAtom, messageAtomFamily } from "../../recoil/atoms/messagesAtom";
import type { Message } from "../../utils/types";
import MessageCard from "./MessageCard";
import { useSocketContext } from "../../providers/SocketProvider";
import { useMessageActions } from "../../hooks/useMessageActions";

interface Props {
    conversationId: number;
    currentUserId?: string;
}

const MessageList: React.FC<Props> = ({ conversationId, currentUserId }) => {
    const messages = useRecoilValue(messageAtomFamily(conversationId));
    const endOfMessagesRef = useRef<HTMLDivElement | null>(null);
    const prevMessageCount = useRef<number>(0);
    const { chatSocket } = useSocketContext();

    const { deleteMessages } = useMessageActions(conversationId);
    const setEditing = useSetRecoilState(editingMessageAtom);

    // ✅ Scroll to bottom on initial load
    useEffect(() => {
        if (messages.length > 0) {
            endOfMessagesRef.current?.scrollIntoView({ behavior: "auto" });
            prevMessageCount.current = messages.length;
        }
    }, [conversationId]); // runs when conversation changes

    // ✅ Scroll to bottom when new message arrives (either sent or received)
    useEffect(() => {
        if (messages.length > prevMessageCount.current) {
            endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
            prevMessageCount.current = messages.length;
        }
    }, [messages]);

    // Observe messages when they appear in viewport to mark them as read
    const observer = useRef<IntersectionObserver | null>(null);

    const handleVisibility = useCallback((entries: IntersectionObserverEntry[]) => {
        const visibleMessageIds: number[] = [];

        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const messageId = Number(entry.target.getAttribute("data-id"));
                const msg = messages.find((m) => m.id === messageId);
                if (msg && msg.status === "DELIVERED" && msg.sender.id !== currentUserId) {
                    visibleMessageIds.push(messageId);
                }
            }
        });

        if (visibleMessageIds.length && chatSocket?.readyState === WebSocket.OPEN) {
            chatSocket.send(
                JSON.stringify({
                    type: "mark_read",
                    message_ids: visibleMessageIds,
                })
            );
        }

    }, [chatSocket, messages, currentUserId]);

    // What does this useEffect do:
    // Every time messages change:
    // Disconnect old observer (to avoid duplicates).
    // Create a new observer watching all message elements.
    // When any message becomes 60% visible,
    // → handleVisibility() runs,
    // → finds visible delivered messages,
    // → sends a mark_read event via WebSocket to backend.
    // Cleanup observer on unmount.
    useEffect(() => {
        if (!chatSocket || !messages.length) return;

        if (observer.current) observer.current.disconnect();

        // This creates a new observer that will call the function handleVisibility
        // whenever an element becomes visible or hidden in the viewport.

        // root: null → means the viewport (the visible part of the screen) is the observing area.

        // threshold: 0.6 → means the callback triggers only when at least 60% of the element is visible.

        // 👉 So when a message scrolls into view by at least 60%, it’s considered “seen.”
        observer.current = new IntersectionObserver(handleVisibility, {
            root: null,
            threshold: 0.6, // mark as seen when 60% of the message is visible
        });

        // Each message <div> in your JSX has an attribute like data-id="123".
        // This loop finds those DOM elements one by one.
        // Then it tells the IntersectionObserver: “Watch this element.”
        // So now your observer knows which specific messages are on screen.
        messages.forEach((msg) => {
            const el = document.querySelector(`[data-id='${msg.id}']`);
            if (el) observer.current?.observe(el);
        });

        // Cleanup when effect re-runs or unmounts
        return () => observer.current?.disconnect();
    }, [messages, handleVisibility, chatSocket]);

    return (
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
            <div className="flex flex-col gap-3">
                {messages.map((msg: Message) => {
                    const isOwn = msg.sender.id === currentUserId;
                    return (
                        <div key={msg.id !== -1 ? msg.id : msg.temp_id} data-id={msg.id}
                            className={`relative max-w-[75%] px-3 py-2 rounded-2xl shadow-sm flex flex-col ${isOwn
                                ? "self-end bg-blue-800 text-white rounded-br-none"
                                : "self-start bg-white text-gray-800 rounded-bl-none border border-gray-100"
                                }`}
                        >
                            <MessageCard
                                message={msg}
                                isOwn={isOwn}
                                onEdit={(m) => setEditing(m)}
                                onDelete={(id) => deleteMessages(id)}
                            />
                        </div>
                    );
                })}
                <div ref={endOfMessagesRef} />
            </div>
        </div>
    );
};

export default MessageList;
