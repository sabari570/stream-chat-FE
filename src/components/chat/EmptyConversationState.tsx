import React from "react";

interface Props {
    onStartChat: () => void;
}

const EmptyConversationState: React.FC<Props> = ({ onStartChat }) => (
    <div className="text-center mt-24">
        <h2 className="text-lg font-semibold text-foreground">No Conversations Yet</h2>
        <p className="mt-2 text-sm text-muted-foreground">
            You don’t have any active chats. Start one now!
        </p>
        <button
            onClick={onStartChat}
            className="mt-4 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
            Start a Conversation
        </button>
    </div>
);

export default EmptyConversationState;
