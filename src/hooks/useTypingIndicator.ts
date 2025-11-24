import { useCallback, useEffect, useRef } from "react";

interface UseTypingIndicatorProps {
    conversationId: number;
    sendTypingEvent: (isTyping: boolean) => void;
    enabled?: boolean;
}

interface UseTypingIndicatorReturn {
    handleTypingStart: () => void;
    handleTypingStop: () => void;
}

/**
 * Hook to manage typing indicators with smart debouncing
 * - Sends typing_start when user begins typing
 * - Sends typing_stop after 3 seconds of inactivity
 * - Automatically stops typing on unmount
 */
export const useTypingIndicator = ({
    sendTypingEvent,
    enabled = true }: UseTypingIndicatorProps): UseTypingIndicatorReturn => {
    const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isTypingRef = useRef(false);
    const lastActivityRef = useRef<number>(Date.now());

    // Stop typing helper
    const stopTyping = useCallback(() => {
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
        }

        if (isTypingRef.current && enabled) {
            sendTypingEvent(false);
            isTypingRef.current = false;
        }
    }, [sendTypingEvent, enabled]);

    // Start typing handler
    const handleTypingStart = useCallback(() => {
        if (!enabled) return;

        // Clear existing timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        // Send typing start only if not already typing
        if (!isTypingRef.current) {
            sendTypingEvent(true);
            isTypingRef.current = true;
        }

        // Update last activity time
        lastActivityRef.current = Date.now();

        // set new timeout to stop typing after 3 seconds
        typingTimeoutRef.current = setTimeout(() => {
            stopTyping();
        }, 3000);
    }, [sendTypingEvent, enabled, stopTyping]);

    // Explicit stop typing handler
    const handleTypingStop = useCallback(() => {
        stopTyping();
    }, [stopTyping]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            // Clear timeout
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }

            // Stop typing on unmount
            if (isTypingRef.current && enabled) {
                sendTypingEvent(false);
            }
        }
    }, [sendTypingEvent, enabled]);

    return {
        handleTypingStart, handleTypingStop
    }
}