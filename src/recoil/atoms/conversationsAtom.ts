import { atom } from "recoil";
import type { Conversation } from "../../utils/types";

export const conversationsAtom = atom<Conversation[]>({
    key: "conversationsAtom",
    default: []
});

export const activeConversationIdAtom = atom<string | null>({
    key: "activeConversationIdAtom",
    default: null
})