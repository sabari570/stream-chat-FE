import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { useRecoilValue, useSetRecoilState } from "recoil";
import { editingMessageAtom, messageAtomFamily } from "../../recoil/atoms/messagesAtom";
import type { Message } from "../../utils/types";
import MessageCard from "./MessageCard";
import { useSocketContext } from "../../providers/SocketProvider";
import { useMessageActions } from "../../hooks/useMessageActions";
import { ArrowDown, Loader2 } from "lucide-react";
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
    const { chatSocket } = useSocketContext();
    const { deleteMessages } = useMessageActions(conversationId);
    const setEditing = useSetRecoilState(editingMessageAtom);

    const endOfMessagesRef = useRef<HTMLDivElement | null>(null);
    const messagesContainerRef = useRef<HTMLDivElement | null>(null);
    const topObserverRef = useRef<HTMLDivElement | null>(null);
    const prevMessageCount = useRef<number>(0);
    const prevScrollHeight = useRef<number>(0);
    const prevScrollTop = useRef<number>(0);
    const isInitialLoad = useRef<boolean>(true);
    const manualJump = useRef<boolean>(false);
    const prevLastMessageId = useRef<number | null>(null);
    const [showJumpToBottom, setShowJumpToBottom] = useState(false);

    /**
     * JUMP TO BOTTOM HANDLER
     * Reset scroll memory when manually jumping
     */
    const handleJumpToBottom = useCallback(() => {
        console.log('⬇️ Manual jump to bottom');
        manualJump.current = true;
        prevScrollTop.current = 0;
        prevScrollHeight.current = 0;
        endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
        setShowJumpToBottom(false);
    }, []);

    /**
     * Logic to hide "Jump to Bottom" button when user scrolls to bottom
     */
    useEffect(() => {
        const container = messagesContainerRef.current;
        if (!container) return;

        let timeoutId: number;
        const handleScroll = () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                const isNearBottom =
                    container.scrollHeight - container.scrollTop - container.clientHeight < 150;
                if (isNearBottom) {
                    setShowJumpToBottom(false);
                }
            }, 100); // Debounce by 100ms
        };

        container.addEventListener("scroll", handleScroll, { passive: true });
        console.log("Scroll positions right now:", {
            scrollTop: container.scrollTop,
            scrollHeight: container.scrollHeight,
            clientHeight: container.clientHeight,
        });
        return () => {
            clearTimeout(timeoutId);
            container.removeEventListener("scroll", handleScroll);
        };
    }, []);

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
        const container = messagesContainerRef.current;
        if (!container) return;

        const currentScrollHeight = container.scrollHeight;

        // Detect if user is already at (or close to) the bottom
        const isNearBottom =
            container.scrollHeight - container.scrollTop - container.clientHeight < 150;

        // Only maintain scroll position if:
        // 1. Scroll height changed (means older messages loaded)
        // 2. We are NOT already at bottom
        // 3. And we have a valid previous height stored
        if (
            currentScrollHeight > prevScrollHeight.current &&
            prevScrollHeight.current > 0 &&
            !isNearBottom
        ) {
            const heightDifference = currentScrollHeight - prevScrollHeight.current;
            container.scrollTop = prevScrollTop.current + heightDifference;
            console.log("📍 Maintained scroll position after loading older messages");
        }

        prevScrollHeight.current = currentScrollHeight;
    }, [messages.length]);

    /**
     * Logic for showing "Jump to Bottom" button
     * when user is not near the bottom and new messages arrive
     */
    useEffect(() => {
        const container = messagesContainerRef.current;
        if (!container) return;

        const isNearBottom =
            container.scrollHeight - container.scrollTop - container.clientHeight < 150;

        // NEW MESSAGE LOGIC
        if (messages.length > prevMessageCount.current) {
            if (isNearBottom || manualJump.current) {
                // Scroll to bottom normally
                endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });

                // Reset scroll memory
                manualJump.current = false;
                prevScrollTop.current = 0;
                prevScrollHeight.current = 0;
            } else {
                // Show jump button if user is reading older messages
                setShowJumpToBottom(true);
            }
        }

        prevMessageCount.current = messages.length;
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
    }, [messages.length, handleVisibility, chatSocket]);

    // ============================================
    // ALWAYS SCROLL TO BOTTOM WHEN NEW MESSAGE ARRIVES
    // ============================================
    useEffect(() => {
        if (!messages.length) return;

        const lastMessage = messages[messages.length - 1];

        // Detect if this is a new message (not older history)
        const isNewMessage = lastMessage.id !== prevLastMessageId.current;
        console.log('Is new message:', isNewMessage);

        if (isNewMessage) {
            // // RESET SCROLL MEMORY WHEN MANUALLY JUMPING TO BOTTOM
            prevScrollTop.current = 0;
            prevScrollHeight.current = 0;

            endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
        }

        prevLastMessageId.current = lastMessage.id;
    }, [messages]);

    console.log("COMPONENT RENDER: MessageList");

    return (
        <div
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto p-4 bg-slate-950"
        >
            <div className="flex flex-col gap-3">
                {/* Top sentinel for infinite scroll */}
                <div ref={topObserverRef} className="h-1" />

                {/* Loading indicator for older messages */}
                {isFetchingNextPage && (
                    <div className="flex justify-center py-2">
                        <Loader2 className="animate-spin text-slate-500" size={20} />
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
                                ? 'self-end bg-cyan-600 text-slate-950 rounded-br-none shadow-[0_8px_20px_-12px_rgba(34,211,238,0.5)]'
                                : 'self-start bg-slate-900 text-slate-100 rounded-bl-none border border-slate-800'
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

                {showJumpToBottom && (
                    <button
                        onClick={handleJumpToBottom}
                        className="fixed bottom-40 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-slate-900 text-slate-100 px-4 py-2 rounded-full border border-slate-700 shadow-lg shadow-black/40 font-medium transition-all hover:bg-slate-800 active:scale-95 z-50"
                    >
                        <ArrowDown className="w-5 h-5" />
                        Jump to bottom
                    </button>
                )}


                {/* Bottom anchor for scrolling to latest */}
                <div ref={endOfMessagesRef} />
            </div>
        </div>
    );
};

export default memo(MessageList);
