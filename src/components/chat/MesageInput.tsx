// src/components/chat/MessageInput.tsx
import React, { useEffect, useState } from "react";
import { Send } from "lucide-react";
import TextField from "../common/TextField";
import { useTypingIndicator } from "../../hooks/useTypingIndicator";

interface MessageInputProps {
    conversationId: number;
    onSendMessage: (message: string) => void;
    sendTypingEvent: (isTyping: boolean) => void;
    disabled?: boolean;
    isConnected?: boolean;
}

const MessageInput: React.FC<MessageInputProps> = ({
    conversationId,
    onSendMessage,
    sendTypingEvent,
    disabled,
    isConnected = true
}) => {
    const [message, setMessage] = useState("");

    const { handleTypingStart, handleTypingStop } = useTypingIndicator({
        conversationId,
        sendTypingEvent,
        enabled: isConnected && !disabled
    })

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = message.trim();
        if (!trimmed) return;

        // Stop typing indicator immediately when sending
        handleTypingStop();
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

    return (
        <form
            onSubmit={handleSend}
            className="flex items-center gap-2 p-3 border-t bg-white"
        >
            <div className="flex-1">
                <TextField
                    label=""
                    name="message"
                    placeholder="Type a message..."
                    value={message}
                    onChange={handleInputChange}
                    disabled={disabled || !isConnected}
                    icon={<Send className="text-gray-400 w-4 h-4" />}
                // you can also add helperText or error props if needed
                />
            </div>

            <button
                type="submit"
                disabled={!message.trim() || disabled}
                className="bg-blue-500 text-white rounded-full p-2 hover:bg-blue-600 disabled:opacity-50"
            >
                <Send size={20} />
            </button>
        </form>
    );
};

export default MessageInput;
