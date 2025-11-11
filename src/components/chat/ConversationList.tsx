import React from "react";
import ConversationCard from "./ConversationCard";
import type { Conversation } from "../../utils/types";

interface Props {
    conversations: Conversation[];
}

const ConversationList: React.FC<Props> = ({ conversations }) => {
    return (
        <div className="bg-white rounded-2xl shadow-sm divide-y">
            {conversations.map((conv) => (
                <ConversationCard key={conv.id} conversation={conv} />
            ))}
        </div>
    );
};

export default ConversationList;
