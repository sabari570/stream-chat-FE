// src/components/chat/ChatHeader.tsx
import React, { memo, useMemo } from "react";
import { format, isToday, isYesterday } from "date-fns";
import { useRecoilValue } from "recoil";
import { presenceAtom } from "../../recoil/atoms/presenceAtom";
import { typingUsersAtomFamily } from "../../recoil/atoms/typingAtom";
import { TypingDots } from "../common/TypingDots";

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
    const livePresence = presence[userId];

    // Check if this specific user is typing
    const isUserTyping = useMemo(() => typingUsers.some((user) => user.user_id === userId),
        [typingUsers, userId]);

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
        // Priority: Typing > Online > Last Seen
        if (isUserTyping) {
            return (
                <div className="flex items-center gap-1.5 animate-fade-in">
                    <span className="text-blue-600 font-medium">typing</span>
                    <TypingDots />
                </div>
            );
        }

        if (currentlyOnline) {
            return <div className="flex items-center gap-1 text-sm text-gray-500">
                <span>Online</span>
            </div>;
        }

        return (
            <div className="flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 bg-gray-400 rounded-full"></span>
                <span>{getLastSeenText()}</span>
            </div>
        );
    };

    return (
        <div className="flex items-center gap-3 p-4 border-b bg-white sticky top-0 z-10">
            {/* Avatar */}
            <div className="relative">
                <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center font-medium text-gray-600">
                    {username.charAt(0).toUpperCase()}
                </div>
                {currentlyOnline && (
                    <span className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-white rounded-full"></span>
                )}
            </div>

            {/* User Info */}
            <div className="flex flex-col min-w-0 flex-1">
                <h3 className="text-left font-semibold text-gray-900 truncate">
                    {username}
                </h3>
                <div className="flex items-center text-sm text-gray-600">
                    {getStatusDisplay()}
                </div>
            </div>
        </div>
    );
};

export default memo(ChatHeader);
