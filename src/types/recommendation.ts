export type MoodAnalysis = {
    genres : string[];
    emotionalTone: string;
    reason: string;
}

export type Movie = {
    id: number;
    title: string;
    overview: string;
    poster_path: string | null;
    vote_average: number;
    release_date: string;
    genre_ids: number[];
}