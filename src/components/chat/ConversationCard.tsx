import React from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import type { Conversation } from "../../utils/types";
import { useRecoilValue } from "recoil";
import { presenceAtom } from "../../recoil/atoms/presenceAtom";

interface Props {
    conversation: Conversation;
}

const ConversationCard: React.FC<Props> = ({ conversation }) => {
    const navigate = useNavigate();
    const presence = useRecoilValue(presenceAtom);
    const { other_participant, last_message, last_message_at, unread_count } = conversation;

    const isOnline = presence[other_participant.id]?.is_online ?? other_participant.is_online;

    const lastSeen = last_message_at
        ? formatDistanceToNow(new Date(last_message_at), { addSuffix: true })
        : "No messages yet";

    return (
        <div
            onClick={() => navigate(`/chat/${conversation.id}`, {
                state: { participant: other_participant }
            })}
            className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition"
        >
            <div className="flex items-center gap-4">
                <div className="relative">
                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center font-medium text-gray-600">
                        {other_participant.username.charAt(0).toUpperCase()}
                    </div>
                    {isOnline && (
                        <span className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-white rounded-full"></span>
                    )}
                </div>

                <div>
                    <h3 className="font-medium text-left text-gray-800">{other_participant.username}</h3>
                    <p className={`text-left text-sm text-gray-500 truncate w-48 ${unread_count > 0 ? 'font-semibold text-black' : 'text-gray-500'}`}>
                        {last_message || "No messages yet"}
                    </p>
                </div>
            </div>

            <div className="text-right">
                <p className="text-xs text-gray-400">{lastSeen}</p>
                {unread_count > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-2 text-xs font-semibold bg-blue-600 text-white rounded-full shadow-sm">
                        {unread_count}
                    </span>
                )}
            </div>
        </div>
    );
};

export default ConversationCard;
