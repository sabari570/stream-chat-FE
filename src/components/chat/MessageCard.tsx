import React from "react";
import type { Message } from "../../utils/types";
import { Check, CheckCheck } from "lucide-react";

interface Props {
    message: Message;
    isOwn: boolean;
}

const MessageCard: React.FC<Props> = ({ message, isOwn }) => {
    const formattedTime = new Date(message.created_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });

    const renderStatusIcon = () => {
        if (!isOwn) return null;

        const baseClass = "w-4 h-4 ml-1";

        switch (message.status) {
            case "SENT":
                return <Check strokeWidth={3} className={`${baseClass} text-gray-200`} />;
            case "DELIVERED":
                return <CheckCheck strokeWidth={3} className={`${baseClass} text-gray-100`} />;
            case "READ":
                return <CheckCheck strokeWidth={4} className={`${baseClass} text-green-500`} />;
            default:
                return null;
        }
    };

    return (
        <div>
            <p className="whitespace-pre-wrap wrap-break-word text-left leading-relaxed">{message.content}</p>

            <div
                className={`flex items-center justify-end mt-1 space-x-1 text-[10px] ${isOwn ? "text-blue-100" : "text-gray-400"
                    }`}
            >
                <span>{formattedTime}</span>
                {renderStatusIcon()}
            </div>
        </div>
    );
};

export default MessageCard;
