import { useRecoilState } from "recoil";
import { useSocketContext } from "../../providers/SocketProvider";
import { presenceAtom } from "../../recoil/atoms/presenceAtom";
import { useEffect } from "react";

export const usePresenceEvents = () => {
    const { presenceSocket } = useSocketContext();
    const [_, setPresence] = useRecoilState(presenceAtom);
    console.log("Inside usePresenceEvent hook");

    useEffect(() => {
        if (!presenceSocket) return;

        presenceSocket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                const { type, data: payload } = data;
                if (type === "presence") {
                    const { user_id, username, is_online, timestamp } = payload;
                    console.log("Payload obtained: ", payload)
                    setPresence((prev) => ({
                        ...prev,
                        [user_id]: { user_id, username, is_online, timestamp },
                    }));
                }
            } catch (error) {
                console.error("Error parsing presence event:", error);
            }
        }

        return () => {
            console.debug("Unmounting usePresenceEvent hook!");
            presenceSocket.onmessage = null;
        };
    }, [presenceSocket, setPresence]);
};