import { useRecoilState } from "recoil";
import { useSocketContext } from "../../providers/SocketProvider";
import { conversationsAtom } from "../../recoil/atoms/conversationsAtom";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

export const useConversationUpdates = () => {
    const { conversationSocket } = useSocketContext();
    const [_, setConversations] = useRecoilState(conversationsAtom);
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!conversationSocket) return;
        conversationSocket.onmessage = (event) => {
            try {
                const parsed = JSON.parse(event.data);
                const { type, data } = parsed;
                console.log("Type and data obtained: ", type, data);

                if (type === "conversation_update") {
                    const updatedConv = data.conversation;

                    // ---------------------
                    // 1️⃣ UPDATE RECOIL
                    // ---------------------
                    setConversations((prev) => {
                        const exists = prev.some((c) => c.id === updatedConv.id);

                        if (exists) {
                            return prev.map((c) =>
                                c.id === updatedConv.id ? updatedConv : c
                            );
                        } else {
                            return [updatedConv, ...prev];
                        }
                    });

                    // ---------------------
                    // 2️⃣ UPDATE REACT QUERY
                    // ---------------------
                    queryClient.setQueryData(["conversations"], (oldData: any) => {
                        if (!oldData) return oldData;

                        const exists = oldData.conversations.some(
                            (c: any) => c.id === updatedConv.id
                        );

                        const newList = exists
                            ? oldData.conversations.map((c: any) =>
                                c.id === updatedConv.id ? updatedConv : c
                            )
                            : [updatedConv, ...oldData.conversations];

                        return {
                            ...oldData,
                            conversations: newList,
                        };
                    });
                }
            } catch (error) {
                console.error("Conversation update parse error:", error);
            }
        }
        return () => {
            conversationSocket.onmessage = null;
        };
    }, [conversationSocket, setConversations, queryClient])
};