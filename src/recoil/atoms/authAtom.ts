import { atom } from "recoil";

export interface AuthState {
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    token: string | null;
}

export const authAtom = atom<AuthState>({
    key: 'authAtom',
    default: {
        isAuthenticated: false,
        isLoading: false,
        error: null,
        token: null,
    }
})