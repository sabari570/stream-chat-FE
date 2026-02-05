import React from "react";

interface Props {
    onStartChat: () => void;
}

const EmptyConversationState: React.FC<Props> = ({ onStartChat }) => (
    <div className="text-center mt-24">
        <h2 className="text-lg font-semibold text-slate-100">No Conversations Yet</h2>
        <p className="text-sm text-slate-500 mt-2">
            You don’t have any active chats. Start one now!
        </p>
        <button
            onClick={onStartChat}
            className="mt-4 px-4 py-2 bg-cyan-500 text-slate-950 rounded-xl text-sm hover:bg-cyan-400 transition shadow-[0_8px_20px_-12px_rgba(34,211,238,0.6)]"
        >
            Start a Conversation
        </button>
    </div>
);

export default EmptyConversationState;
