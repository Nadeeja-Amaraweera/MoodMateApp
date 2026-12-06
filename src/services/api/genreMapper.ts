export const genreMap: Record<string, number> = {
  Action: 28, Adventure: 12, Animation: 16, Comedy: 35,
  Drama: 18, Horror: 27, Romance: 10749, Fantasy: 14,
  Thriller: 53, Mystery: 9648, Documentary: 99,
  Family: 10751, "Science Fiction": 878,
};

export function mapGenresToIds(genreNames: string[]): number[] {
  return genreNames
    .map((name) => genreMap[name])
    .filter((id): id is number => id !== undefined);
}