export type FavouriteMovie = {
    movieId: number;
    title: string;
    posterPath: string | null;
    voteAverage: number;
    releaseDate: string;
    savedAt: Date;
}