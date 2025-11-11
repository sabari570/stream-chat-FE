import { atom, selectorFamily } from "recoil";

export interface UserPresence {
    user_id: number;
    username: string;
    is_online: boolean;
    timestamp: string;
}

export const presenceAtom = atom<Record<number, UserPresence>>({
    key: "presenceAtom",
    default: {}
});

// selectorFamily is a Recoil utility that lets you create a parameterized selector.
// Meaning — instead of one fixed selector, 
// it can return different selectors depending on an argument (here, userId).

// For example: So basically:
//      “Give me the selector for user #3’s presence”
//      “Now give me for user #10”
export const selectorUserPresence = selectorFamily({
    key: "selectUserPresence",
    get: (userId: number) => ({ get }) => {
        const all = get(presenceAtom);
        return all[userId] || null;
    }
});