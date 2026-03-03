// src/components/chat/MessageInput.tsx
import React, { memo, useEffect, useRef, useState } from "react";
import { Check, Send, X, Mic, Square } from "lucide-react";
import TextField from "../common/TextField";
import { useTypingIndicator } from "../../hooks/useTypingIndicator";
import type { Message } from "../../utils/types";
import api from "../../interceptors/axiosInterceptor";
import { audioManager } from "../../utils/audioManager";

interface MessageInputProps {
    conversationId: number;
    onSendMessage: (message: string) => void;
    sendTypingEvent: (isTyping: boolean) => void;
    sendRecordingEvent: (isRecording: boolean) => void;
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
    sendRecordingEvent,
    disabled,
    isConnected = true,
    editingMessage = null,
    onConfirmEdit,
    onCancelEdit,
}) => {
    const [message, setMessage] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
    const [recordingTime, setRecordingTime] = useState(0);
    const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
    const startTimeRef = useRef<number>(0);

    const { handleTypingStart, handleTypingStop } = useTypingIndicator({
        conversationId,
        sendTypingEvent,
        enabled: isConnected && !disabled
    });

    useEffect(() => {
        if (editingMessage) {
            setMessage(editingMessage.content);
        }
    }, [editingMessage]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = message.trim();
        if (!trimmed) return;

        handleTypingStop();

        if (editingMessage && onConfirmEdit) {
            onConfirmEdit(editingMessage.id, trimmed);
            setMessage("");
            return;
        }

        onSendMessage(trimmed);
        setMessage("");
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setMessage(value);

        if (value.length > 0) handleTypingStart();
        else handleTypingStop();
    };

    useEffect(() => {
        return () => handleTypingStop();
    }, [handleTypingStop]);

    const isEditingMode = Boolean(editingMessage);

    const startRecording = async () => {
        try {
            startTimeRef.current = Date.now();
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            let mimeType = "audio/webm;codecs=opus";
            if (!MediaRecorder.isTypeSupported(mimeType)) {
                mimeType = "audio/webm";
            }

            const recorder = new MediaRecorder(stream, { mimeType });
            const chunks: BlobPart[] = []; // ✅ DO NOT USE STATE

            recorder.ondataavailable = (event) => {
                if (event.data && event.data.size > 0) {
                    chunks.push(event.data);
                }
            };

            recorder.onstop = async () => {
                audioManager.stopRecording();
                sendRecordingEvent(false);
                console.log("Recorder stopped. Chunks:", chunks.length);

                const blob = new Blob(chunks, { type: recorder.mimeType });
                console.log("Final blob size:", blob.size);

                if (blob.size === 0) {
                    console.error("Blob is empty — nothing to upload");
                    return;
                }

                console.log("Blob MIME type:", blob.type);
                console.log("Recorder MIME type:", recorder.mimeType);

                // CREATE AUDIO ELEMENT TO GET REAL DURATION
                const audio = document.createElement("audio");
                const audioUrl = URL.createObjectURL(blob);
                audio.src = audioUrl;

                audio.onloadedmetadata = async () => {
                    let duration = audio.duration;

                    // Fallback for Firefox (0, NaN, Infinity)
                    if (!duration || !isFinite(duration)) {
                        duration = (Date.now() - startTimeRef.current) / 1000;
                        console.log("Using fallback duration:", duration.toFixed(2), "seconds");
                    } else {
                        console.log("Using metadata duration:", duration, "seconds");
                    }

                    // Clean up object URL
                    URL.revokeObjectURL(audioUrl);

                    const extension = recorder.mimeType.includes("mp4") ? "m4a" : "webm";

                    const formData = new FormData();
                    formData.append("audio", blob, `voice-${Date.now()}.${extension}`);
                    formData.append("conversation_id", conversationId.toString());
                    formData.append("temp_id", `temp-${Date.now()}`);
                    formData.append("audio_duration", duration.toString());

                    try {
                        await api.post(
                            `/chat/conversations/${conversationId}/upload-voice/`,
                            formData
                        );
                        console.log("Audio uploaded successfully");
                    } catch (err) {
                        console.error("Upload failed", err);
                    } finally {
                        stream.getTracks().forEach(track => track.stop());
                    }
                };
            };
            // Stop any playing audio BEFORE recording
            audioManager.startRecording();

            recorder.start();
            sendRecordingEvent(true); 
            setMediaRecorder(recorder);
            setIsRecording(true);
            setRecordingTime(0);

            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);

        } catch (err) {
            console.error("Microphone access denied:", err);
        }
    };

    const stopRecording = () => {
        if (!mediaRecorder) return;

        sendRecordingEvent(false);
        if (mediaRecorder.state !== "inactive") {
            mediaRecorder.stop(); // triggers onstop → upload happens there
        }

        setIsRecording(false);

        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    };

    const formatTime = (secs: number) => {
        const m = Math.floor(secs / 60);
        const s = (secs % 60).toString().padStart(2, "0");
        return `${m}:${s}`;
    };

    return (
        <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-border bg-card/80 p-3"
        >
            <div className="flex-1">
                <TextField
                    label=""
                    name="message"
                    placeholder="Type a message..."
                    value={message}
                    onChange={handleInputChange}
                    disabled={disabled || !isConnected || isRecording}
                    icon={<Send className="h-4 w-4 text-muted-foreground" />}
                />
            </div>

            {isEditingMode ? (
                <>
                    <button type="button" className="rounded-full bg-secondary p-2 text-secondary-foreground hover:opacity-90"
                        onClick={() => { onCancelEdit?.(); setMessage(""); }}>
                        <X size={20} />
                    </button>
                    <button type="submit" disabled={!message.trim()}
                        className="rounded-full bg-emerald-500 p-2 text-white hover:bg-emerald-600 disabled:opacity-50">
                        <Check size={20} />
                    </button>
                </>
            ) : isRecording ? (
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-sm text-destructive">
                        <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                        Recording {formatTime(recordingTime)}
                    </div>
                    <button type="button" onClick={stopRecording}
                        className="rounded-full bg-destructive p-2 text-destructive-foreground hover:opacity-90">
                        <Square size={20} />
                    </button>
                </div>
            ) : message.trim().length > 0 ? (
                <button type="submit" className="rounded-full bg-primary p-2 text-primary-foreground hover:opacity-90">
                    <Send size={20} />
                </button>
            ) : (
                <button type="button" onClick={startRecording}
                    className="rounded-full bg-secondary p-2 text-secondary-foreground hover:opacity-90">
                    <Mic size={20} />
                </button>
            )}
        </form>
    );
};

export default memo(MessageInput);
