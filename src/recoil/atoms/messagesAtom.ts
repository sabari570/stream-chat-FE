import { atomFamily } from "recoil";
import type { Message } from "../../utils/types";

export const messageAtomFamily = atomFamily<Message[], number>({
    key: "messagesAtomFamily",
    default: []
});