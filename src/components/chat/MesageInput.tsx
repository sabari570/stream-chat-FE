// src/components/chat/MessageInput.tsx
import React, { useState } from "react";
import { Send } from "lucide-react";
import TextField from "../common/TextField";

interface MessageInputProps {
    onSendMessage: (message: string) => void;
    disabled?: boolean;
}

const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage, disabled }) => {
    const [message, setMessage] = useState("");

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = message.trim();
        if (!trimmed) return;
        onSendMessage(trimmed);
        setMessage("");
    };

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
                    onChange={(e) => setMessage(e.target.value)}
                    disabled={disabled}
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
