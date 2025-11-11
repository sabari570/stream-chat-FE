import { useEffect } from "react";
import type { Socket } from "socket.io-client";

export const useSocket = (
    socket: Socket | null,
    event: string,
    handler: (...args: any[]) => void,
) => {
    useEffect(() => {
        if (!socket) return;

        socket.on(event, handler);

        return () => {
            socket.off(event, handler);
        };
    }, [socket, event, handler]);
}