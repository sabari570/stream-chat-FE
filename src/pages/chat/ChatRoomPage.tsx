import React, { useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import ChatHeader from "../../components/chat/ChatHeader";
import MessageList from "../../components/chat/MessageList";
import { useRecoilValue, useSetRecoilState } from "recoil";
import { userAtom } from "../../recoil/atoms/userAtom";
import MessageInput from "../../components/chat/MesageInput";
import { useChatSocket } from "../../hooks/useSocketEvents/useChatEvents";
import { editingMessageAtom, messageAtomFamily } from "../../recoil/atoms/messagesAtom";
import { useMessageActions } from "../../hooks/useMessageActions";
import { useInfiniteMessages } from "../../hooks/useMessages";

const ChatRoomPage: React.FC = () => {
    const { conversation_id } = useParams<{ conversation_id: string }>();
    const conversationId = Number(conversation_id);
    const location = useLocation();
    const participant = location.state?.participant;
    const currentUser = useRecoilValue(userAtom);
    const {
        data,
        isLoading,
        hasOlderMessages,
        isFetchingNextPage,
        fetchNextPage,
        queryClient,
    } = useInfiniteMessages(conversationId);
    const { sendMessage, sendTypingEvent, isConnected } = useChatSocket(conversationId);
    const editingMessage = useRecoilValue(editingMessageAtom);
    const setEditingMessage = useSetRecoilState(editingMessageAtom);
    const setMessages = useSetRecoilState(messageAtomFamily(conversationId));
    const { editMessage } = useMessageActions(conversationId);

    useEffect(() => {
        queryClient.removeQueries({
            queryKey: ['messages', conversationId]
        });

    }, [conversationId, queryClient]);

    console.log("Data fetched: ", data);

    const handleSendMessage = (message: string) => {
        if (message.trim()) sendMessage(message);
    };

    const handleConfirmEdit = (id: number, updatedText: string) => {
        editMessage(id, updatedText);

        setMessages(prev =>
            prev.map(m => (m.id === id ? { ...m, content: updatedText, updated_at: new Date().toISOString() } : m))
        );

        setEditingMessage(null);
    };

    const handleCancelEdit = () => {
        setEditingMessage(null);
    };

    const messages = data?.pages[0]?.messages || [];
    const otherParticipant = participant || messages?.[0]?.recipient;

    return (
        <div className="flex flex-col h-[calc(100vh-100px)]">
            {isLoading || !data || !isConnected ? (
                <div className="flex items-center justify-center h-full">
                    <Loader2 className="animate-spin text-gray-500" size={32} />
                </div>
            ) : (
                <>
                    <ChatHeader
                        userId={otherParticipant?.id}
                        username={otherParticipant?.username}
                        isOnline={otherParticipant?.is_online}
                        lastSeen={otherParticipant?.last_seen}
                        conversationId={conversationId}
                    />
                    <MessageList
                        conversationId={conversationId}
                        currentUserId={currentUser?.id}
                        hasOlderMessages={hasOlderMessages}
                        isFetchingNextPage={isFetchingNextPage}
                        fetchNextPage={fetchNextPage}
                    />
                    <MessageInput
                        conversationId={conversationId}
                        onSendMessage={handleSendMessage}
                        sendTypingEvent={sendTypingEvent}
                        isConnected={isConnected}
                        editingMessage={editingMessage}
                        onConfirmEdit={handleConfirmEdit}
                        onCancelEdit={handleCancelEdit}
                    />
                </>
            )}
        </div>
    );
};

export default ChatRoomPage;
