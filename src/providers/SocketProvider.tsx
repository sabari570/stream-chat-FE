// src/context/SocketProvider.tsx
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createSocketConnection } from "../services/socketService";

interface SocketContextType {
  presenceSocket: WebSocket | null;
  chatSocket: WebSocket | null;
  connectPresenceSocket: (url: string, token?: string) => void;
  connectChatSocket: (url: string, token?: string) => void;
  disconnectPresenceSocket: () => void;
  disconnectChatSocket: () => void;
  disconnectAll: () => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [presenceSocket, setPresenceSocket] = useState<WebSocket | null>(null);
  const [chatSocket, setChatSocket] = useState<WebSocket | null>(null);

  // Refs to track reconnect state
  const presenceReconnectRef = useRef<number | null>(null);
  const chatReconnectRef = useRef<number | null>(null);

  // Utility: reconnect with exponential backoff
  const scheduleReconnect = (
    type: "presence" | "chat",
    url: string,
    token?: string,
    attempt = 1
  ) => {
    const delay = Math.min(5000 * attempt, 15000); // max 15s
    console.warn(`🔁 Reconnecting ${type} socket in ${delay / 1000}s (attempt ${attempt})...`);

    const reconnectTimer = window.setTimeout(() => {
      if (type === "presence") connectPresenceSocket(url, token, attempt + 1);
      else connectChatSocket(url, token, attempt + 1);
    }, delay);

    if (type === "presence") presenceReconnectRef.current = reconnectTimer;
    else chatReconnectRef.current = reconnectTimer;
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
          if (presenceReconnectRef.current) {
            clearTimeout(presenceReconnectRef.current);
            presenceReconnectRef.current = null;
          }
        },
        onClose: () => {
          console.log("⚠️ Presence socket closed!");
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
        onClose: () => {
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

  const disconnectPresenceSocket = useCallback(() => {
    if (presenceReconnectRef.current) clearTimeout(presenceReconnectRef.current);
    presenceReconnectRef.current = null;
    presenceSocket?.close();
    setPresenceSocket(null);
  }, [presenceSocket]);

  const disconnectChatSocket = useCallback(() => {
    if (chatReconnectRef.current) clearTimeout(chatReconnectRef.current);
    chatReconnectRef.current = null;
    chatSocket?.close();
    setChatSocket(null);
  }, [chatSocket]);

  const disconnectAll = useCallback(() => {
    disconnectPresenceSocket();
    disconnectChatSocket();
  }, [disconnectPresenceSocket, disconnectChatSocket]);

  // Cleanup when provider unmounts
  useEffect(() => {
    const storedUserData = localStorage.getItem("user");
    if (storedUserData) {
      connectPresenceSocket("presence/");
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
        connectPresenceSocket,
        connectChatSocket,
        disconnectPresenceSocket,
        disconnectChatSocket,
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
