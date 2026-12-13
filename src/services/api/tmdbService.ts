const BASE_URL = "https://api.themoviedb.org/3";
const TOKEN = process.env.EXPO_PUBLIC_TMDB_ACCESS_TOKEN

export type TmdbMovie = {
    id: number;
    title: string;
    overview: string;
    poster_path: string | null;
    vote_average: number;
    release_date: string;
    imdb_id?: string;
}

export type TmdbVideo = {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
};

export type TmdbMovieDetails = TmdbMovie & {
  genres?: { id: number; name: string }[];
  runtime?: number;
  videos?: { results: TmdbVideo[] };
};

export async function discoverMoreMoviesByGenres(genreIds: number[]): Promise<TmdbMovie[]> {
    if (genreIds.length === 0) return [];

    const withGenres = genreIds.join("|");

    const url = `${BASE_URL}/discover/movie?with_genres=${withGenres}`;

    const response = await fetch(url, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });

  if (!response.ok) {
    throw new Error(`TMDB error: ${response.status}`);
  }

  const data = await response.json();
  return data.results as TmdbMovie[];
}

export async function getNowPlayingMovies(): Promise<TmdbMovie[]> {
  const url = `${BASE_URL}/movie/now_playing?language=en-US&page=1`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  if (!response.ok) {
    throw new Error(`TMDB now playing error: ${response.status}`);
  }
  const data = await response.json();
  return data.results as TmdbMovie[];
}

export const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

export function getPosterUrl(posterPath: string | null): string | null {
  return posterPath ? `${IMAGE_BASE}${posterPath}` : null;
}

export async function getMovieDetails(movieId:number): Promise<TmdbMovie> {
  const url = `${BASE_URL}/movie/${movieId}?append_to_response=videos`

  const response = await fetch(url,{
    headers:{Authorization: `Bearer ${TOKEN}`}
  });

  if (!response.ok) throw new Error(`TMDB ERROR: ${response.status}`);

  return (await response.json()) as TmdbMovie;
}

export async function getNowPlatingMovies(): Promise<TmdbMovie[]>{

  const url = `${BASE_URL}/movie/now_playing?language=en-US&page=1`;

  const response = await fetch(url,{
    headers: {Authorization: `Bearer ${TOKEN}`}
  });

  if (!response.ok) {
    throw new Error(`TMDB movie play error ${response.status}`)
  };

  const data = await response.json();
  return data.results as TmdbMovie[];
}

export async function searchMovies(query:string): Promise<TmdbMovie[]> {
  if (!query.trim()) return [];

  const url = `${BASE_URL}/search/movie?query=${encodeURIComponent(query.trim())}&language=en-US&page=1`;

  const response = await fetch(url,{
    headers: {Authorization: `Bearer ${TOKEN}`}
  });

  if (!response.ok) {
    throw new Error(`TMDB Search error ${response.status}`)
  };

  const data = await response.json();
  return data.results as TmdbMovie[];
}

export function getImdbUrl(imdbId: string | null | undefined): string | null {
  if (!imdbId) return null;
  return `https://www.imdb.com/title/${imdbId}/`;
}