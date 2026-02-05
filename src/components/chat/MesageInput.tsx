// src/components/chat/MessageInput.tsx
import React, { memo, useEffect, useState } from "react";
import { Check, Send, X } from "lucide-react";
import TextField from "../common/TextField";
import { useTypingIndicator } from "../../hooks/useTypingIndicator";
import type { Message } from "../../utils/types";

interface MessageInputProps {
    conversationId: number;
    onSendMessage: (message: string) => void;
    sendTypingEvent: (isTyping: boolean) => void;
    disabled?: boolean;
    isConnected?: boolean;
    editingMessage?: Message | null;
    onConfirmEdit?: (id: number, updatedText: string) => void;
    onCancelEdit?: () => void;
}

const MessageInput: React.FC<MessageInputProps> = ({
    conversationId,
    onSendMessage,
    sendTypingEvent,
    disabled,
    isConnected = true,
    editingMessage = null,
    onConfirmEdit,
    onCancelEdit,
}) => {
    const [message, setMessage] = useState("");

    const { handleTypingStart, handleTypingStop } = useTypingIndicator({
        conversationId,
        sendTypingEvent,
        enabled: isConnected && !disabled
    });

    // Prefill & update input when entering edit mode
    useEffect(() => {
        if (editingMessage) {
            setMessage(editingMessage.content);
        }
    }, [editingMessage]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = message.trim();
        if (!trimmed) return;

        // Stop typing indicator immediately when sending
        handleTypingStop();

        // If editing => call edit callback instead of sending
        if (editingMessage && onConfirmEdit) {
            onConfirmEdit(editingMessage.id, trimmed);
            setMessage("");
            return;
        }

        // Normal send
        onSendMessage(trimmed);
        setMessage("");
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setMessage(value);

        // Trigger typing indicator only if there's actual content
        if (value.length > 0) {
            handleTypingStart();
        } else {
            // Stop typing if input is cleared
            handleTypingStop();
        }
    };

    // Stop typing on unmount (handled by useTypingIndicator)
    useEffect(() => {
        return () => {
            handleTypingStop();
        };
    }, [handleTypingStop]);

    const isEditingMode = Boolean(editingMessage);

    return (
        <form
            onSubmit={handleSend}
            className="flex items-center gap-2 p-3 border-t border-slate-800 bg-slate-900/70"
        >
            <div className="flex-1">
                <TextField
                    label=""
                    name="message"
                    placeholder="Type a message..."
                    value={message}
                    onChange={handleInputChange}
                    disabled={disabled || !isConnected}
                    icon={<Send className="text-slate-500 w-4 h-4" />}
                // you can also add helperText or error props if needed
                />
            </div>

            {isEditingMode ? (
                <>
                    {/* Cancel edit */}
                    <button
                        type="button"
                        className="bg-slate-800 text-slate-200 rounded-full p-2 hover:bg-slate-700"
                        onClick={() => {
                            onCancelEdit?.();
                            setMessage("");
                        }}
                    >
                        <X size={20} />
                    </button>

                    {/* Confirm edit */}
                    <button
                        type="submit"
                        disabled={!message.trim()}
                        className="bg-emerald-500 text-slate-950 rounded-full p-2 hover:bg-emerald-400 disabled:opacity-50"
                    >
                        <Check size={20} />
                    </button>
                </>
            ) : (
                <button
                    type="submit"
                    disabled={!message.trim() || disabled}
                    className="bg-cyan-500 text-slate-950 rounded-full p-2 hover:bg-cyan-400 disabled:opacity-50"
                >
                    <Send size={20} />
                </button>
            )}
        </form>
    );
};

export default memo(MessageInput);
