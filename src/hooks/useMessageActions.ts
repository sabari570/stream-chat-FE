import { useSocketContext } from "../providers/SocketProvider"

export const useMessageActions = (_conversationId: number) => {
    const { chatSocket } = useSocketContext();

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
