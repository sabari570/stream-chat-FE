import { useMutation, useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import { authService } from "../services/authService";
import type { AuthResponse, LoginPayload, SignupPayload } from "../utils/types";
import { notify } from "../utils/toastUtils";

export const useSignupMutation = (options?: {
    onMutate?: () => void;
    onSuccess?: (data: any) => void;
    onError?: (error: any) => void;
}): UseMutationResult<AuthResponse, unknown, SignupPayload, void> => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: authService.signup,
        onMutate: () => {
            options?.onMutate?.();
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['user'] });
            notify.success("Account created successfully");
            options?.onSuccess?.(data);
        },
        onError: (error) => {
            options?.onError?.(error);
        },
    })
}

export const useLoginMutation = (options?: {
    onMutate?: () => void;
    onSuccess?: (data: any) => void;
    onError?: (error: any) => void;
}): UseMutationResult<AuthResponse, unknown, LoginPayload, void> => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: authService.login,
        onMutate: async () => {
            options?.onMutate?.();
        },
        onSuccess: async (data) => {
            localStorage.setItem("user", JSON.stringify(data.user));
            queryClient.setQueryData(["user"], data.user);
            await queryClient.invalidateQueries({ queryKey: ["user"] });
            notify.success("Logged in successfully");
            options?.onSuccess?.(data);
        },
        onError: (error) => {
            options?.onError?.(error);
        },
    })
}