import React from "react";

interface Props {
    onStartChat: () => void;
}

const EmptyConversationState: React.FC<Props> = ({ onStartChat }) => (
    <div className="text-center mt-24">
        <h2 className="text-lg font-semibold text-gray-700">No Conversations Yet</h2>
        <p className="text-sm text-gray-500 mt-2">
            You don’t have any active chats. Start one now!
        </p>
        <button
            onClick={onStartChat}
            className="mt-4 px-4 py-2 bg-primary text-white rounded-xl text-sm hover:bg-primary/90 transition"
        >
            Start a Conversation
        </button>
    </div>
);

export default EmptyConversationState;
