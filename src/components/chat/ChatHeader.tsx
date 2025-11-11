// src/components/chat/ChatHeader.tsx
import React from "react";
import { format, isToday, isYesterday } from "date-fns";
import { useRecoilValue } from "recoil";
import { presenceAtom } from "../../recoil/atoms/presenceAtom";

interface Props {
    userId: number;
    username: string;
    isOnline: boolean;
    lastSeen?: string; // ISO string like "2025-11-04T06:57:12.856251Z"
}

const ChatHeader: React.FC<Props> = ({ userId, username, isOnline, lastSeen }) => {
    const presence = useRecoilValue(presenceAtom);
    const livePresence = presence[userId];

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
            <div className="flex flex-col">
                <h3 className="text-left font-medium text-gray-800">{username}</h3>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                    {currentlyOnline ? (
                        <>
                            <span>Online</span>
                        </>
                    ) : (
                        <>
                            <span className="inline-block h-2 w-2 bg-gray-400 rounded-full"></span>
                            <span>{getLastSeenText()}</span>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChatHeader;
