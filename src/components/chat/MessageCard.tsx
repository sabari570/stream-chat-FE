import React, { useState } from "react";
import type { Message } from "../../utils/types";
import { Pencil, Trash, Check, CheckCheck } from "lucide-react";
import ConfirmDialog from "./DeleteConfirmModal";
import AudioPlayer from "./AudioComponent";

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
    const isAudio = message.message_type === "AUDIO";

    const renderStatusIcon = () => {
        if (!isOwn || isDeleted) return null;
        const baseClass = "w-4 h-4 ml-1";
        switch (message.status) {
            case "SENT": return <Check strokeWidth={3} className={`${baseClass} text-primary-foreground/70`} />;
            case "DELIVERED": return <CheckCheck strokeWidth={3} className={`${baseClass} text-primary-foreground/80`} />;
            case "READ": return <CheckCheck strokeWidth={4} className={`${baseClass} text-blue-400 dark:text-green-700`} />;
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
                {/* ================= MESSAGE BODY ================= */}
                {isDeleted ? (
                    <p className="inline-block rounded-md border border-border bg-muted px-3 py-1 text-sm italic text-muted-foreground">
                        This message was deleted
                    </p>
                ) : isAudio ? (
                    <AudioPlayer url={message.file_url || ""} duration={message.audio_duration || 0} isOwn={isOwn} />
                ) : (
                    <p className="whitespace-pre-wrap leading-relaxed text-left text-sm">
                        {message.content}
                    </p>
                )}

                {/* Hover icons */}
                {isOwn && !isDeleted && (
                    <div
                        className={`absolute -top-5 right-0 flex gap-2 rounded-md border border-border bg-card px-2 py-1 shadow transition-all duration-200 ${hover ? "translate-y-0 opacity-100" : "-translate-y-1 pointer-events-none opacity-0"
                            }`}
                    >
                        {!isAudio && <Pencil size={16} className="cursor-pointer text-muted-foreground" onClick={() => onEdit(message)} />}
                        <Trash size={16} className="cursor-pointer text-destructive" onClick={() => setShowDeletePopup(true)} />
                    </div>
                )}

                {/* Time + status */}
                <div className={`mt-1 flex items-center justify-end space-x-1 text-[10px] ${isOwn ? "text-primary-foreground/75" : "text-muted-foreground"}`}>
                    <span>{formattedTime}</span>
                    {renderStatusIcon()}
                </div>
            </div>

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
