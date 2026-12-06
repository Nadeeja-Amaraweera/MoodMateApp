export type MoodAnalysis = {
    genres: string[];
    emotionalTone: string;
    reason: string
};

export type AnalyzeMoodInput = {
    moods: string[];
    feelings: string
};

export type AnalyzeMoodResult =
    | { ok: true; data: MoodAnalysis }
    | { ok: false; data: AnalyzeMoodError };

export type AnalyzeMoodError =
    | { kind: "rate-limit" }
    | { kind: "network" }
    | { kind: "invalid-response"; raw: string }
    | { kind: "unknown"; message: string };
