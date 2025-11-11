import { useMutation, useQueryClient } from "@tanstack/react-query";
import { conversationService } from "../services/conversationService";

export const useCreateConversation = (options?: {
    onSuccess?: (data: any) => void;
    onError?: (error: any) => void;
}) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (participantId: number) => conversationService.createConversation(participantId),
        onSuccess: async (data) => {
            await queryClient.invalidateQueries({ queryKey: ["conversations"] });
            options?.onSuccess?.(data);
        },
        onError: (error) => {
            console.error("Error creating conversation:", error);
            options?.onError?.(error);
        },
    });
};