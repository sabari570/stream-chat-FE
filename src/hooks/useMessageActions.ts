import { useSetRecoilState } from "recoil";
import { useSocketContext } from "../providers/SocketProvider"
import { messageAtomFamily } from "../recoil/atoms/messagesAtom";

export const useMessageActions = (conversationId: number) => {
    const { chatSocket } = useSocketContext();
    const setMessages = useSetRecoilState(messageAtomFamily(conversationId));

    const editMessage = (msgId: number, newText: string) => {
        console.log("Sending the edited message: ", msgId, newText);
        chatSocket?.send(
            JSON.stringify({
                type: "edit_message",
                message_id: msgId,
                content: newText,
            })
        );
    }

    const deleteMessages = (ids: number[] | number) => {
        const messageIds = Array.isArray(ids) ? ids : [ids];

        chatSocket?.send(
            JSON.stringify({
                type: "delete_messages",
                message_ids: messageIds,
            })
        );
    };

    return { editMessage, deleteMessages };
}