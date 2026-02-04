// src/services/socketService.ts

const WEBSOCKET_BASE_URL = import.meta.env.VITE_WEBSOCKET_BASE_URL || "";

interface CreateSocketOptions {
  url: string;
  token?: string;
  onMessage?: (event: MessageEvent) => void;
  onOpen?: () => void;
  onClose?: (event: CloseEvent) => void;
  onError?: (event: Event) => void;
}

/**
 * Creates a native WebSocket connection for Django Channels.
 */
export const createSocketConnection = ({
  url,
  token,
  onMessage,
  onOpen,
  onClose,
  onError,
}: CreateSocketOptions): WebSocket => {
  const socketUrl = token ? `${url}?token=${token}` : `${WEBSOCKET_BASE_URL}${url}`;

  const socket = new WebSocket(socketUrl);

  let pingInterval: number | null = null;

  socket.onopen = () => {
    console.log("✅ WebSocket connected:", socketUrl);

    // Start sending pings every 25 seconds
    // pingInterval = window.setInterval(() => {
    //   if (socket.readyState === WebSocket.OPEN) {
    //     socket.send(JSON.stringify({ type: "ping" }));
    //   }
    // }, 25000);
    onOpen?.();
  };

  socket.onmessage = (event) => {
    onMessage?.(event);
  };

  socket.onclose = (event) => {
    console.log("🔌 WebSocket closed:", socketUrl);
    onClose?.(event);
  };

  socket.onerror = (event) => {
    console.error("❌ WebSocket error:", event);
    if (pingInterval) clearInterval(pingInterval);
    onError?.(event);
  };

  return socket;
};
