import React from "react";
import ConversationCard from "./ConversationCard";
import type { Conversation } from "../../utils/types";

interface Props {
    conversations: Conversation[];
}

const ConversationList: React.FC<Props> = ({ conversations }) => {
    return (
        <div className="divide-y divide-border rounded-2xl border border-border bg-card/90 shadow-[0_16px_50px_-32px_rgba(2,12,27,0.45)] backdrop-blur">
            {conversations.map((conv) => (
                <ConversationCard key={conv.id} conversation={conv} />
            ))}
        </div>
    );
};

export default ConversationList;
