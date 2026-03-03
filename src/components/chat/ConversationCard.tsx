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
            className="flex cursor-pointer items-center justify-between p-4 transition hover:bg-muted/80"
        >
            <div className="flex items-center gap-4">
                <div className="relative">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted font-medium text-foreground">
                        {other_participant.username.charAt(0).toUpperCase()}
                    </div>
                    {isOnline && (
                        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card bg-emerald-400"></span>
                    )}
                </div>

                <div>
                    <h3 className="text-left font-medium text-card-foreground">{other_participant.username}</h3>
                    <p className={`w-48 truncate text-left text-sm ${unread_count > 0 ? 'font-semibold text-card-foreground' : 'text-muted-foreground'}`}>
                        {last_message ? (isLastMessageByCurrentUser ? `You: ${last_message}` : last_message) : "No messages yet"}
                    </p>
                </div>
            </div>

            <div className="text-right">
                <p className="text-xs text-muted-foreground">{lastSeen}</p>
                {unread_count > 0 && (
                    <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-primary px-2 text-xs font-semibold text-primary-foreground">
                        {unread_count}
                    </span>
                )}
            </div>
        </div>
    );
};

export default ConversationCard;
