import { atom } from "recoil";

export interface User{
    id: string;
    username: string;
    email: string;
    avatar?: string;
}

export const userAtom = atom<User | null>({
    key: 'userAtom',
    default: null,
})