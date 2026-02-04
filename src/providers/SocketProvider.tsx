// src/context/SocketProvider.tsx
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createSocketConnection } from "../services/socketService";
import { useSetRecoilState } from "recoil";
import { authAtom } from "../recoil/atoms/authAtom";
import { userAtom } from "../recoil/atoms/userAtom";
import { notify } from "../utils/toastUtils";

interface SocketContextType {
  presenceSocket: WebSocket | null;
  chatSocket: WebSocket | null;
  conversationSocket: WebSocket | null;
  connectPresenceSocket: (url: string, token?: string) => void;
  connectChatSocket: (url: string, token?: string) => void;
  connectConversationSocket: (url: string, token?: string) => void;
  disconnectPresenceSocket: () => void;
  disconnectChatSocket: () => void;
  disconnectConversationSocket: () => void;
  disconnectAll: () => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [presenceSocket, setPresenceSocket] = useState<WebSocket | null>(null);
  const [chatSocket, setChatSocket] = useState<WebSocket | null>(null);
  const [conversationSocket, setConversationSocket] = useState<WebSocket | null>(null);
  const setAuth = useSetRecoilState(authAtom);
  const setUser = useSetRecoilState(userAtom);

  // Refs to track reconnect state
  const presenceReconnectRef = useRef<number | null>(null);
  const chatReconnectRef = useRef<number | null>(null);
  const conversationReconnectRef = useRef<number | null>(null);
  const presenceHeartBeatRef = useRef<number | null>(null);
  const sessionExpiredRef = useRef(false);


  // Utility: reconnect with exponential backoff
  const scheduleReconnect = (
    type: "presence" | "chat" | "conversations",
    url: string,
    token?: string,
    attempt = 1
  ) => {
    const delay = Math.min(5000 * attempt, 15000); // max 15s
    console.warn(`🔁 Reconnecting ${type} socket in ${delay / 1000}s (attempt ${attempt})...`);

    const reconnectTimer = window.setTimeout(() => {
      if (type === "presence") connectPresenceSocket(url, token, attempt + 1);
      else if (type === "chat") connectChatSocket(url, token, attempt + 1);
      else connectConversationSocket(url, token, attempt + 1);
    }, delay);

    if (type === "presence") presenceReconnectRef.current = reconnectTimer;
    else if (type === "chat") chatReconnectRef.current = reconnectTimer;
    else conversationReconnectRef.current = reconnectTimer;
  };

  const connectPresenceSocket = useCallback(
    (url: string, token?: string, attempt = 1) => {
      // Clear existing socket
      presenceSocket?.close();

      const socket = createSocketConnection({
        url,
        token,
        onOpen: () => {
          console.log("✅ Presence socket connected!");

          // START HEARTBEAT
          presenceHeartBeatRef.current = window.setInterval(() => {
            if (socket.readyState === WebSocket.OPEN) {
              socket.send(JSON.stringify({ type: "ping" }));
            }
          }, 25000); // 25s < Redis TTL (60s)

          if (presenceReconnectRef.current) {
            clearTimeout(presenceReconnectRef.current);
            presenceReconnectRef.current = null;
          }
        },
        onClose: (event) => {
          if (sessionExpiredRef.current) return;
          if (event.code === 4001) {
            handleSessionExpired();
            return;
          }
          console.log("⚠️ Presence socket closed!");

          // STOP HEARTBEAT
          if (presenceHeartBeatRef.current) {
            clearInterval(presenceHeartBeatRef.current);
            presenceHeartBeatRef.current = null;
          }

          // Auto-reconnect only if user didn’t manually disconnect
          if (presenceSocket !== null) scheduleReconnect("presence", url, token, attempt);
        },
        onError: () => {
          console.error("❌ Presence socket error!");
          if (presenceSocket !== null) scheduleReconnect("presence", url, token, attempt);
        },
      });

      setPresenceSocket(socket);
    },
    [presenceSocket]
  );

  const connectChatSocket = useCallback(
    (url: string, token?: string, attempt = 1) => {
      chatSocket?.close();

      const socket = createSocketConnection({
        url,
        token,
        onOpen: () => {
          console.log("✅ Chat socket connected!");
          if (chatReconnectRef.current) {
            clearTimeout(chatReconnectRef.current);
            chatReconnectRef.current = null;
          }
        },
        onClose: (event) => {
          if (sessionExpiredRef.current) return;
          if (event.code === 4001) {
            handleSessionExpired();
            return;
          }
          console.log("⚠️ Chat socket closed!");
          if (chatSocket !== null) scheduleReconnect("chat", url, token, attempt);
        },
        onError: () => {
          console.error("❌ Chat socket error!");
          if (chatSocket !== null) scheduleReconnect("chat", url, token, attempt);
        },
      });

      setChatSocket(socket);
    },
    [chatSocket]
  );

  const connectConversationSocket = useCallback(
    (url: string, token?: string, attempt = 1) => {
      conversationSocket?.close();
      const socket = createSocketConnection({
        url,
        token,
        onOpen: () => {
          console.log("✅ Conversation socket connected!");
          if (conversationReconnectRef.current) {
            clearTimeout(conversationReconnectRef.current);
            conversationReconnectRef.current = null;
          }
        },
        onClose: (event) => {
          if (sessionExpiredRef.current) return;
          if (event.code === 4001) {
            handleSessionExpired();
            return;
          }
          console.log("⚠️ Conversation socket closed!");
          if (conversationSocket !== null)
            scheduleReconnect("conversations", url, token, attempt);
        },
        onError: () => {
          console.error("❌ Conversation socket error!");
          if (conversationSocket !== null)
            scheduleReconnect("conversations", url, token, attempt);
        }
      });

      setConversationSocket(socket);
    },
    [conversationSocket]
  );

  const disconnectPresenceSocket = useCallback(() => {
    if (presenceReconnectRef.current) clearTimeout(presenceReconnectRef.current);
    presenceReconnectRef.current = null;

    // STOP HEARTBEAT
    if (presenceHeartBeatRef.current) {
      clearInterval(presenceHeartBeatRef.current);
      presenceHeartBeatRef.current = null;
    }

    presenceSocket?.close();
    setPresenceSocket(null);
  }, [presenceSocket]);

  const disconnectChatSocket = useCallback(() => {
    if (chatReconnectRef.current) clearTimeout(chatReconnectRef.current);
    chatReconnectRef.current = null;
    chatSocket?.close();
    setChatSocket(null);
  }, [chatSocket]);

  const disconnectConversationSocket = useCallback(() => {
    if (conversationReconnectRef.current)
      clearTimeout(conversationReconnectRef.current);

    conversationReconnectRef.current = null;
    conversationSocket?.close();
    setConversationSocket(null);
  }, [conversationSocket]);

  const disconnectAll = useCallback(() => {
    disconnectPresenceSocket();
    disconnectChatSocket();
    disconnectConversationSocket();
  }, [disconnectPresenceSocket, disconnectChatSocket, disconnectConversationSocket]);

  const handleSessionExpired = useCallback(() => {
    if (sessionExpiredRef.current) return;
    sessionExpiredRef.current = true;

    console.warn("🔒 Session expired (token). Logging out...");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setAuth({ isAuthenticated: false, isLoading: false, error: null, token: null });
    notify.error("Session expired. Please log in again.");
    disconnectAll();
  }, [disconnectAll, setAuth, setUser]);

  // Cleanup when provider unmounts
  useEffect(() => {
    const storedUserData = localStorage.getItem("user");
    if (storedUserData) {
      connectPresenceSocket("presence/");
      connectConversationSocket("conversations/");
    }
    return () => {
      disconnectAll();
    };
  }, []);

  return (
    <SocketContext.Provider
      value={{
        presenceSocket,
        chatSocket,
        conversationSocket,
        connectPresenceSocket,
        connectChatSocket,
        connectConversationSocket,
        disconnectPresenceSocket,
        disconnectChatSocket,
        disconnectConversationSocket,
        disconnectAll,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocketContext = () => {
  const context = useContext(SocketContext);
  if (!context) throw new Error("useSocketContext must be used within a SocketProvider");
  return context;
};
