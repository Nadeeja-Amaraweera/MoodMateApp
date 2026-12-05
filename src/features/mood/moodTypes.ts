export type MoodId =
    | "happy"
    | "sad"
    | "angry"
    | "stressed"
    | "relaxed"
    | "excited"
    | "hopeful"
    | "anxious"
    | "grateful"
    | "lonely"
    | "bored"
    | "loved";

export type Mood = {
    id: MoodId;
    label: string;
    emoji: string;
    selectedClassName: string;
    unselectedClassName: string;
}