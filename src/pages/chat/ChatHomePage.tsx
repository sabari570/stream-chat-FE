import React, { useEffect } from 'react';
import { useRecoilState, useRecoilValue, useResetRecoilState, useSetRecoilState } from 'recoil';
import { userAtom } from '../../recoil/atoms/userAtom';
import { useConversations } from '../../hooks/useConversation';
import ConversationList from '../../components/chat/ConversationList';
import EmptyConversationState from '../../components/chat/EmptyConversationState';
import StartConversationModal from '../../components/chat/StartConversationModal';
import { authAtom } from '../../recoil/atoms/authAtom';
import { useSocketContext } from '../../providers/SocketProvider';
import { presenceAtom } from '../../recoil/atoms/presenceAtom';
import { conversationsAtom } from '../../recoil/atoms/conversationsAtom';
import { useConversationUpdates } from '../../hooks/useSocketEvents/useConversationUpdates';
import { usePushNotifications } from '../../hooks/usePushNotifications';
import ThemeToggle from '../../components/common/ThemeToggle';

const ChatHomePage: React.FC = () => {
  const user = useRecoilValue(userAtom);
  const setUser = useSetRecoilState(userAtom);
  const [_, setAuth] = useRecoilState(authAtom);
  const { data, isLoading } = useConversations();
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const { disconnectPresenceSocket, disconnectConversationSocket } = useSocketContext();
  const resetPresence = useResetRecoilState(presenceAtom);
  const setConversations = useSetRecoilState(conversationsAtom);
  const resetConversations = useResetRecoilState(conversationsAtom);

  usePushNotifications(user?.id ? Number.parseInt(user.id) : 0);

  useEffect(() => {
    if (data?.conversations) {
      setConversations(data.conversations);
    }
  }, [data, setConversations]);

  const conversations = useRecoilValue(conversationsAtom);

  // Calling the custom hook for realtime conversation updates
  useConversationUpdates();

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setAuth({ isAuthenticated: false, isLoading: false, error: null, token: null });
    disconnectPresenceSocket();
    disconnectConversationSocket();
    resetPresence();
    resetConversations();
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-left text-2xl font-semibold text-foreground">Chats</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Welcome {user?.username || "Guest"} 👋
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-2 sm:justify-end">
            <button
              onClick={() => setIsModalOpen(true)}
              className="rounded-xl cursor-pointer bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Start New Chat
            </button>

            <ThemeToggle />

            <button
              onClick={handleLogout}
              className="rounded-xl cursor-pointer bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Logout
            </button>
          </div>
        </header>

        {isLoading ? (
          <p className="mt-10 text-center text-muted-foreground">Loading conversations...</p>
        ) : conversations.length > 0 ? (
          <ConversationList conversations={conversations} />
        ) : (
          <EmptyConversationState onStartChat={() => setIsModalOpen(true)} />
        )}

        {isModalOpen && <StartConversationModal onClose={() => setIsModalOpen(false)} />}
      </div>
    </div>
  );
};

export default ChatHomePage;
