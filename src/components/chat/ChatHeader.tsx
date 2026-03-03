// src/components/chat/ChatHeader.tsx
import React, { memo, useMemo } from "react";
import { format, isToday, isYesterday } from "date-fns";
import { useRecoilValue } from "recoil";
import { presenceAtom } from "../../recoil/atoms/presenceAtom";
import { typingUsersAtomFamily } from "../../recoil/atoms/typingAtom";
import { TypingDots } from "../common/TypingDots";
import { recordingUsersAtomFamily } from "../../recoil/atoms/recordingUsersAtom";

interface Props {
    userId: number;
    username: string;
    isOnline: boolean;
    lastSeen?: string;
    conversationId: number;
}

const ChatHeader: React.FC<Props> = ({ userId, username, isOnline, lastSeen, conversationId }) => {
    const presence = useRecoilValue(presenceAtom);
    const typingUsers = useRecoilValue(typingUsersAtomFamily(conversationId));
    const recordingUsers = useRecoilValue(recordingUsersAtomFamily(conversationId));
    const livePresence = presence[userId];

    // Check if this specific user is typing
    const isUserTyping = useMemo(() => typingUsers.some((user) => user.user_id === userId),
        [typingUsers, userId]);

    const isUserRecording = useMemo(
        () => recordingUsers.some((user) => user.user_id === userId),
        [recordingUsers, userId]
    );

    const currentlyOnline = livePresence?.is_online ?? isOnline;
    const currentLastSeen = livePresence?.timestamp ?? lastSeen;

    const getLastSeenText = () => {
        if (!currentLastSeen) return "last seen recently";

        const date = new Date(currentLastSeen);
        const timeFormatted = format(date, "hh:mm a"); // e.g. 03:25 PM

        if (isToday(date)) {
            return `last seen today at ${timeFormatted}`;
        } else if (isYesterday(date)) {
            return `last seen yesterday at ${timeFormatted}`;
        } else {
            return `last seen on ${format(date, "MMM dd")} at ${timeFormatted}`;
        }
    };

    const getStatusDisplay = () => {
        // Priority: Recording > Typing > Online > Last Seen

        if (isUserRecording) {
            return (
                <div className="flex items-center gap-2 animate-fade-in">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                    <span className="text-red-400 font-medium animate-pulse">
                        recording audio…
                    </span>
                </div>
            );
        }

        if (isUserTyping) {
            return (
                <div className="flex items-center gap-1.5 animate-fade-in">
                    <span className="text-cyan-400 font-medium">
                        typing
                    </span>
                    <TypingDots />
                </div>
            );
        }

        if (currentlyOnline) {
            return (
                <div className="flex items-center gap-1 text-sm text-emerald-400">
                    <span>Online</span>
                </div>
            );
        }

        return (
                <div className="flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-muted-foreground"></span>
                <span>{getLastSeenText()}</span>
            </div>
        );
    };

    return (
        <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-card/90 p-4 backdrop-blur">
            {/* Avatar */}
            <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted font-medium text-foreground">
                    {username.charAt(0).toUpperCase()}
                </div>
                {currentlyOnline && (
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card bg-emerald-400"></span>
                )}
            </div>

            {/* User Info */}
            <div className="flex flex-col min-w-0 flex-1">
                <h3 className="truncate text-left font-semibold text-card-foreground">
                    {username}
                </h3>
                <div className="flex items-center text-sm text-muted-foreground">
                    {getStatusDisplay()}
                </div>
            </div>
        </div>
    );
};

export default memo(ChatHeader);
