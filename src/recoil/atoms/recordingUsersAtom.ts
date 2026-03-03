import { atomFamily } from "recoil";
import type { RecordingUser } from "../../utils/types";

export const recordingUsersAtomFamily = atomFamily<RecordingUser[], number>({
    key: "recordingUsersAtomFamily",
    default: [],
})