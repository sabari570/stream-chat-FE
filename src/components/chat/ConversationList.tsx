import React from "react";
import ConversationCard from "./ConversationCard";
import type { Conversation } from "../../utils/types";

interface Props {
    conversations: Conversation[];
}

const ConversationList: React.FC<Props> = ({ conversations }) => {
    return (
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.7)] divide-y divide-slate-800">
            {conversations.map((conv) => (
                <ConversationCard key={conv.id} conversation={conv} />
            ))}
        </div>
    );
};

export default ConversationList;
