import { atomFamily } from "recoil";
import type { TypingUser } from "../../utils/types";

/**
 * Tracks typing users per conversation
 * Key: conversationId
 * Value: Array of users currently typing
 */
export const typingUsersAtomFamily = atomFamily<TypingUser[], number>({
    key: 'typingUsersAtomFamily',
    default: [],
});