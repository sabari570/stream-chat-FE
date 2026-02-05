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
    <div className="min-h-screen p-8 bg-slate-950">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-left text-2xl font-semibold text-slate-100">Chats</h1>
            <p className="text-sm text-slate-400 mt-1">
              Welcome {user?.username || "Guest"} 👋
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2 bg-cyan-500 text-slate-950 rounded-xl text-sm hover:bg-cyan-400 transition shadow-[0_8px_20px_-12px_rgba(34,211,238,0.6)]"
            >
              Start New Chat
            </button>

            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-rose-500 text-white rounded-xl text-sm hover:bg-rose-400 transition shadow-[0_8px_20px_-12px_rgba(244,63,94,0.5)]"
            >
              Logout
            </button>
          </div>
        </header>

        {isLoading ? (
          <p className="text-slate-400 text-center mt-10">Loading conversations...</p>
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
