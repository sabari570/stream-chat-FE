import React, { memo, useCallback, useEffect, useRef } from "react";
import { useRecoilValue, useSetRecoilState } from "recoil";
import { editingMessageAtom, messageAtomFamily } from "../../recoil/atoms/messagesAtom";
import type { Message } from "../../utils/types";
import MessageCard from "./MessageCard";
import { useSocketContext } from "../../providers/SocketProvider";
import { useMessageActions } from "../../hooks/useMessageActions";
import { Loader2 } from "lucide-react";
interface Props {
    conversationId: number;
    currentUserId?: string;
    hasOlderMessages?: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage: () => void;
}

const MessageList: React.FC<Props> = ({
    conversationId,
    currentUserId,
    hasOlderMessages,
    isFetchingNextPage,
    fetchNextPage,
}) => {
    const messages = useRecoilValue(messageAtomFamily(conversationId));
    const endOfMessagesRef = useRef<HTMLDivElement | null>(null);
    const messagesContainerRef = useRef<HTMLDivElement | null>(null);
    const topObserverRef = useRef<HTMLDivElement | null>(null);
    const prevMessageCount = useRef<number>(0);
    const prevScrollHeight = useRef<number>(0);
    const prevScrollTop = useRef<number>(0);
    const isInitialLoad = useRef<boolean>(true);

    const { chatSocket } = useSocketContext();
    const { deleteMessages } = useMessageActions(conversationId);
    const setEditing = useSetRecoilState(editingMessageAtom);

    // ============================================
    // INFINITE SCROLL LOGIC (Load Older Messages)
    // ============================================

    /**
     * Intersection Observer for detecting when user scrolls to top
     * When the top sentinel div becomes visible, load more messages
     */
    useEffect(() => {
        if (!topObserverRef.current || !hasOlderMessages) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const firstEntry = entries[0];

                // If top sentinel is visible and we're not already fetching
                if (firstEntry.isIntersecting && !isFetchingNextPage) {
                    console.log('Loading older messages...');

                    // Store current scroll height before loading new messages
                    if (messagesContainerRef.current) {
                        prevScrollHeight.current = messagesContainerRef.current.scrollHeight;
                        prevScrollTop.current = messagesContainerRef.current.scrollTop;
                    }

                    fetchNextPage();
                }
            },
            {
                root: messagesContainerRef.current,
                rootMargin: '100px', // Trigger 100px before reaching top
                threshold: 0.1,
            }
        );

        // We are observing the top sentinel element
        observer.observe(topObserverRef.current);

        return () => observer.disconnect();
    }, [hasOlderMessages, isFetchingNextPage, fetchNextPage]);

    // ============================================
    // SCROLL POSITION MANAGEMENT
    // ============================================

    /**
     * After loading older messages, maintain scroll position
     * So user stays viewing the same message they were looking at
     */
    useEffect(() => {
        if (!messagesContainerRef.current) return;

        const container = messagesContainerRef.current;
        const currentScrollHeight = container.scrollHeight;

        // If new messages were added (scroll height increased)
        if (currentScrollHeight > prevScrollHeight.current && prevScrollHeight.current > 0) {
            // Calculate how much the height increased
            console.log('Previous scroll height:', prevScrollHeight.current);
            console.log('Current scroll height:', currentScrollHeight);
            const heightDifference = currentScrollHeight - prevScrollHeight.current;
            console.log('Height difference after loading older messages:', heightDifference);

            // Adjust scroll position to maintain view
            container.scrollTop = prevScrollTop.current + heightDifference;
            console.log('Adjusted scrollTop to:', container.scrollTop);

            console.log('📍 Maintained scroll position after loading older messages');
        }

        prevScrollHeight.current = currentScrollHeight;
    }, [messages.length]);

    /**
     * Scroll to bottom on initial load and when new messages arrive
     */
    useEffect(() => {
        if (!messagesContainerRef.current) return;

        // Initial load: scroll to bottom
        if (isInitialLoad.current && messages.length > 0) {
            endOfMessagesRef.current?.scrollIntoView({ behavior: 'auto' });
            prevMessageCount.current = messages.length;
            isInitialLoad.current = false;
            return;
        }

        // New message arrived (sent or received)
        if (messages.length > prevMessageCount.current) {
            const container = messagesContainerRef.current;
            const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 150;

            // Only auto-scroll if user is near the bottom
            if (isNearBottom) {
                endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
            }

            prevMessageCount.current = messages.length;
        }
    }, [messages.length]);

    // ============================================
    // MARK MESSAGES AS READ
    // ============================================

    const observer = useRef<IntersectionObserver | null>(null);

    const handleVisibility = useCallback((entries: IntersectionObserverEntry[]) => {
        const visibleMessageIds: number[] = [];

        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const messageId = Number(entry.target.getAttribute('data-id'));
                const msg = messages.find((m) => m.id === messageId);

                if (msg && msg.status === 'DELIVERED' && msg.sender.id !== currentUserId) {
                    visibleMessageIds.push(messageId);
                }
            }
        });

        if (visibleMessageIds.length && chatSocket?.readyState === WebSocket.OPEN) {
            chatSocket.send(
                JSON.stringify({
                    type: 'mark_read',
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
            root: messagesContainerRef.current,
            threshold: 0.6,
        });

        // Each message <div> in your JSX has an attribute like data-id="123".
        // This loop finds those DOM elements one by one.
        // Then it tells the IntersectionObserver: “Watch this element.”
        // So now your observer knows which specific messages are on screen.
        messages.forEach((msg) => {
            const el = document.querySelector(`[data-id='${msg.id}']`);
            if (el) observer.current?.observe(el);
        });

        return () => observer.current?.disconnect();
    }, [messages, handleVisibility, chatSocket]);

    return (
        <div
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto p-4 bg-gray-50"
        >
            <div className="flex flex-col gap-3">
                {/* Top sentinel for infinite scroll */}
                <div ref={topObserverRef} className="h-1" />

                {/* Loading indicator for older messages */}
                {isFetchingNextPage && (
                    <div className="flex justify-center py-2">
                        <Loader2 className="animate-spin text-gray-400" size={20} />
                    </div>
                )}

                {/* Messages list */}
                {messages.map((msg: Message) => {
                    const isOwn = msg.sender.id === currentUserId;
                    return (
                        <div
                            key={msg.id !== -1 ? msg.id : msg.temp_id}
                            data-id={msg.id}
                            className={`relative max-w-[75%] px-3 py-2 rounded-2xl shadow-sm flex flex-col ${isOwn
                                ? 'self-end bg-blue-800 text-white rounded-br-none'
                                : 'self-start bg-white text-gray-800 rounded-bl-none border border-gray-100'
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

                {/* Bottom anchor for scrolling to latest */}
                <div ref={endOfMessagesRef} />
            </div>
        </div>
    );
};

export default memo(MessageList);