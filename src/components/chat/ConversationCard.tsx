import React from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import type { Conversation } from "../../utils/types";
import { useRecoilValue } from "recoil";
import { presenceAtom } from "../../recoil/atoms/presenceAtom";
import { userAtom } from "../../recoil/atoms/userAtom";

interface Props {
    conversation: Conversation;
}

const ConversationCard: React.FC<Props> = ({ conversation }) => {
    const navigate = useNavigate();
    const presence = useRecoilValue(presenceAtom);
    const currentUser = useRecoilValue(userAtom);
    const { other_participant, last_message, last_message_at, unread_count } = conversation;
    const isLastMessageByCurrentUser =
        currentUser?.id && conversation.last_message_by
            ? String(conversation.last_message_by) === String(currentUser.id)
            : false;

    const isOnline = presence[other_participant.id]?.is_online ?? other_participant.is_online;

    const lastSeen = last_message_at
        ? formatDistanceToNow(new Date(last_message_at), { addSuffix: true })
        : "No messages yet";

    return (
        <div
            onClick={() => navigate(`/chat/${conversation.id}`, {
                state: { participant: other_participant }
            })}
            className="p-4 flex items-center justify-between hover:bg-slate-800/60 cursor-pointer transition"
        >
            <div className="flex items-center gap-4">
                <div className="relative">
                    <div className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center font-medium text-slate-200">
                        {other_participant.username.charAt(0).toUpperCase()}
                    </div>
                    {isOnline && (
                        <span className="absolute bottom-0 right-0 h-3 w-3 bg-emerald-400 border-2 border-slate-900 rounded-full"></span>
                    )}
                </div>

                <div>
                    <h3 className="font-medium text-left text-slate-100">{other_participant.username}</h3>
                    <p className={`text-left text-sm text-slate-500 truncate w-48 ${unread_count > 0 ? 'font-semibold text-slate-100' : 'text-slate-500'}`}>
                        {last_message ? (isLastMessageByCurrentUser ? `You: ${last_message}` : last_message) : "No messages yet"}
                    </p>
                </div>
            </div>

            <div className="text-right">
                <p className="text-xs text-slate-500">{lastSeen}</p>
                {unread_count > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-2 text-xs font-semibold bg-cyan-500 text-slate-950 rounded-full shadow-[0_6px_16px_-10px_rgba(34,211,238,0.6)]">
                        {unread_count}
                    </span>
                )}
            </div>
        </div>
    );
};

export default ConversationCard;
