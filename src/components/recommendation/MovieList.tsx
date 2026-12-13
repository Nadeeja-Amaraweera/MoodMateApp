import { TmdbMovie } from "@/services/api/tmdbService";
import { colors, spacing, typography } from "@/theme";
import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  SharedValue,
  useAnimatedScrollHandler,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import MovieCard from "./MovieCard";

type MovieListProps = {
  movies: TmdbMovie[];
  header: ReactElement;
  onMoviePress: (movie: TmdbMovie) => void;
  scrollY?: SharedValue<number>;
};

export default function MovieList({
  movies,
  header,
  onMoviePress,
  scrollY,
}: MovieListProps) {
  const insets = useSafeAreaInsets();

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      if (scrollY) {
        scrollY.value = event.contentOffset.y;
      }
    },
  });

  return (
    <Animated.FlatList
      style={styles.list}
      data={movies}
      numColumns={2}
      columnWrapperStyle={styles.column}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item, index }) => (
        <MovieCard movie={item} onPress={onMoviePress} index={index} />
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No matching films</Text>
          <Text style={styles.emptyText}>
            Try adjusting your filter or describing your mood differently.
          </Text>
        </View>
      }
      onScroll={onScroll}
      scrollEventThrottle={16}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(insets.bottom + 24, 36) },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingTop: 16,
  },
  column: {
    gap: 12,
  },
  emptyBox: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyTitle: {
    ...typography.cardTitle,
    marginBottom: 6,
  },
  emptyText: {
    ...typography.secondary,
    textAlign: "center",
    color: colors.textSecondary,
  },
});
