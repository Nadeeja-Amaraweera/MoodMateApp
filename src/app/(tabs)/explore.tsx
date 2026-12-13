import MovieCard from "@/components/recommendation/MovieCard";
import {
  GlassBackground,
  GlassHeader,
  GlassInput,
  GlassSkeleton,
} from "@/components/ui";
import {
  getNowPlatingMovies,
  searchMovies,
  TmdbMovie,
} from "@/services/api/tmdbService";
import { colors, radius, spacing, typography } from "@/theme";
import { useRouter } from "expo-router";
import { Search, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);

  const [latest, setLatest] = useState<TmdbMovie[]>([]);
  const [searchResult, setSearchResult] = useState<TmdbMovie[]>([]);
  const [query, setQuery] = useState("");
  const [loadingLatest, setLoadingLatest] = useState(true);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const movies = await getNowPlatingMovies();
        if (!cancelled) setLatest(movies);
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? "Failed to load latest movies");
      } finally {
        if (!cancelled) setLoadingLatest(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const result = await searchMovies(query);
        if (!cancelled) setSearchResult(result);
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? "Search failed");
      } finally {
        if (!cancelled) setLoadingSearch(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const isSearching = query.trim().length > 0;
  const movies = isSearching ? searchResult : latest;
  const loading = isSearching ? loadingSearch : loadingLatest;

  const handleQueryChange = (text: string) => {
    setQuery(text);
    if (!text.trim()) {
      setSearchResult([]);
      setLoadingSearch(false);
      setError(null);
    } else {
      setLoadingSearch(true);
      setError(null);
    }
  };

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const subtitle = isSearching
    ? `${searchResult.length} result${
        searchResult.length === 1 ? "" : "s"
      } for "${query.trim()}"`
    : "Movies in theatres now";

  return (
    <GlassBackground>
      <GlassHeader title="Explore" subtitle={subtitle} scrollY={scrollY} />

      <View style={styles.searchWrap}>
        <GlassInput
          value={query}
          onChangeText={handleQueryChange}
          placeholder="Search movies..."
          autoCapitalize="none"
          autoCorrect={false}
          leftIcon={<Search size={18} color={colors.textSecondary} />}
          rightElement={
            query.length > 0 ? (
              <Pressable
                onPress={() => handleQueryChange("")}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
              >
                <X size={17} color={colors.textSecondary} />
              </Pressable>
            ) : null
          }
        />
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <View style={styles.skeletonList}>
            <GlassSkeleton height={148} borderRadius={radius.lg} />
            <GlassSkeleton height={148} borderRadius={radius.lg} />
            <GlassSkeleton height={148} borderRadius={radius.lg} />
          </View>
        </View>
      ) : (
        <Animated.FlatList
          style={styles.flex}
          data={movies}
          numColumns={2}
          columnWrapperStyle={styles.movieRow}
          keyExtractor={(item) => String(item.id)}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>
                {isSearching ? "No movies found" : "No movies available"}
              </Text>
              <Text style={styles.emptyText}>
                {isSearching
                  ? "Try searching with a different title."
                  : "Check back shortly for the latest releases."}
              </Text>
            </View>
          }
          renderItem={({ item, index }) => (
            <MovieCard
              movie={item}
              index={index}
              onPress={(movie) =>
                router.push({
                  pathname: "/movie/[id]",
                  params: { id: String(movie.id) },
                })
              }
            />
          )}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: spacing.screenHorizontal,
            paddingBottom: spacing.tabBarClearance + insets.bottom,
          }}
        />
      )}
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  searchWrap: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingTop: 14,
    paddingBottom: 16,
  },
  errorText: {
    ...typography.caption,
    color: colors.white,
    marginTop: 8,
  },
  loadingContainer: {
    flex: 1,
  },
  skeletonList: {
    paddingHorizontal: spacing.screenHorizontal,
    gap: 14,
  },
  movieRow: {
    gap: 12,
  },
  emptyBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    paddingVertical: 48,
  },
  emptyTitle: {
    ...typography.cardTitle,
    marginBottom: 6,
  },
  emptyText: {
    ...typography.secondary,
    textAlign: "center",
  },
});
