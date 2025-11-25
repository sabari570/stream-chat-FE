import { atom, atomFamily } from "recoil";
import type { Message } from "../../utils/types";

export const messageAtomFamily = atomFamily<Message[], number>({
    key: "messagesAtomFamily",
    default: []
});

export const editingMessageAtom = atom<Message | null>({
    key: "editingMessage",
    default: null
});