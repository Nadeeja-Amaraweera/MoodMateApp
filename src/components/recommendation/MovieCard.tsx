import { useFavourite } from "@/features/favourites/useFavorites";
import { getPosterUrl, TmdbMovie } from "@/services/api/tmdbService";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import FavouriteButton from "./FavoriteButton";


type MovieCardProps = {
  movie: TmdbMovie;
  onPress: (movie: TmdbMovie) => void;
}

export default function MovieCard({ movie, onPress }: MovieCardProps) {
  const posterUrl = getPosterUrl(movie.poster_path)
  const [posterFailed, setPosterFailed] = useState(false);
  const year = movie.release_date?.slice(0, 4) || "-";

  const {isFav, loading, toggling , toggle} = useFavourite({
    movieId:movie.id,
    movie:{
      movieId: movie.id,
      title: movie.title,
      posterPath: movie.poster_path,
      voteAverage: movie.vote_average,
      releaseDate: movie.release_date
    },
  });

  return (
    <Pressable
      onPress={() => onPress(movie)}
      accessibilityRole="button"
      accessibilityLabel={`${movie.title}, ${year}, rating ${movie.vote_average.toFixed(1)}`}
      className="mb-4 flex-row rounded-2xl border border-border bg-surface p-3"
    >
      {posterUrl && !posterFailed ? (
        <Image
          source={posterUrl}
          contentFit="cover"
          style={{ width: 88, height: 128, borderRadius: 12 }}
          onError={() => setPosterFailed(true)}
        />
      ) : (
        <View className="h-32 w-[88px] items-center justify-center rounded-xl bg-primary-soft">
          <Text className="text-xs text-text-muted">No poster</Text>
        </View>
      )}

      <View className="ml-3 flex-1">
        <View className="flex-row items-start justify-between">
          <Text
            className="flex-1 text-base font-bold text-text-main"
            numberOfLines={2}
          >
            {movie.title}
          </Text>
          {!loading && (
            <View className="ml-2">
              <FavouriteButton
                isFav={isFav}
                toggling={toggling}
                onPress={toggle}
                size="sm"
              />
            </View>
          )}
        </View>

        <View className="mt-1 flex-row items-center">
          <Text className="text-xs text-text-muted">{year}</Text>
          <Text className="mx-2 text-xs text-text-muted">•</Text>
          <Text className="text-xs font-semibold text-primary">
            ★ {movie.vote_average.toFixed(1)}
          </Text>
        </View>

        <Text
          className="mt-2 text-xs text-text-muted"
          numberOfLines={4}
        >
          {movie.overview || "No description available."}
        </Text>

      </View>
    </Pressable>
  );
}