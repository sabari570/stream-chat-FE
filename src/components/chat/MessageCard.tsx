import React, { useState } from "react";
import type { Message } from "../../utils/types";
import { Pencil, Trash, Check, CheckCheck } from "lucide-react";
import ConfirmDialog from "./DeleteConfirmModal";

interface Props {
    message: Message;
    isOwn: boolean;
    onEdit: (msg: Message) => void;
    onDelete: (id: number) => void;
}

const MessageCard: React.FC<Props> = ({ message, isOwn, onEdit, onDelete }) => {
    const [hover, setHover] = useState(false);
    const [showDeletePopup, setShowDeletePopup] = useState(false);

    const formattedTime = new Date(message.created_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });

    const isDeleted = message.deleted === true;

    const renderStatusIcon = () => {
        if (!isOwn || isDeleted) return null;
        const baseClass = "w-4 h-4 ml-1";
        switch (message.status) {
            case "SENT": return <Check strokeWidth={3} className={`${baseClass} text-gray-200`} />;
            case "DELIVERED": return <CheckCheck strokeWidth={3} className={`${baseClass} text-gray-100`} />;
            case "READ": return <CheckCheck strokeWidth={4} className={`${baseClass} text-green-500`} />;
            default: return null;
        }
    };

    return (
        <>
            <div
                onMouseEnter={() => setHover(true)}
                onMouseLeave={() => setHover(false)}
                className="relative"
            >
                {/* message bubble */}
                {isDeleted ? (
                    <p className="italic text-gray-500 text-sm bg-gray-200 py-1 px-3 rounded-md inline-block">
                        This message was deleted
                    </p>
                ) : (
                    <p className="whitespace-pre-wrap leading-relaxed text-left text-sm">{message.content}</p>
                )}

                {/* Animated hover icons (hidden if deleted) */}
                {isOwn && !isDeleted && (
                    <div
                        className={`absolute -top-5 right-0 flex gap-2 bg-white py-1 px-2 rounded-md shadow transition-all duration-200 ${
                            hover ? "opacity-100 translate-y-0" : "opacity-0 pointer-events-none -translate-y-1"
                        }`}
                    >
                        <Pencil
                            size={16}
                            className="cursor-pointer text-blue-600"
                            onClick={() => onEdit(message)}
                        />
                        <Trash
                            size={16}
                            className="cursor-pointer text-red-600"
                            onClick={() => setShowDeletePopup(true)}
                        />
                    </div>
                )}

                {/* Time + status */}
                <div
                    className={`flex items-center justify-end mt-1 space-x-1 text-[10px] ${
                        isOwn ? "text-blue-100" : "text-gray-400"
                    }`}
                >
                    <span>{formattedTime}</span>
                    {renderStatusIcon()}
                </div>
            </div>

            {/* POPUP */}
            <ConfirmDialog
                open={showDeletePopup}
                title="Delete message?"
                description="This action cannot be undone."
                confirmLabel="Delete"
                cancelLabel="Cancel"
                onCancel={() => setShowDeletePopup(false)}
                onConfirm={() => {
                    onDelete(message.id);
                    setShowDeletePopup(false);
                }}
            />
        </>
    );
};

export default MessageCard;
