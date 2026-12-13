import PosterGridCard from "@/components/recommendation/PosterGridCard";
import {
  GlassBackground,
  GlassButton,
  GlassChip,
  GlassHeader,
  GlassInput,
  GlassSkeleton,
} from "@/components/ui";
import {
  discoverMoreMoviesByGenres,
  getNowPlatingMovies,
  searchMovies,
  TmdbMovie,
} from "@/services/api/tmdbService";
import { colors, radius, spacing, typography } from "@/theme";
import { useRouter } from "expo-router";
import { Search, X } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type CategoryItem = {
  id: string;
  label: string;
  genreId: number | null;
};

const CATEGORIES: CategoryItem[] = [
  { id: "now-playing", label: "Now Playing", genreId: null },
  { id: "action", label: "Action", genreId: 28 },
  { id: "drama", label: "Drama", genreId: 18 },
  { id: "thriller", label: "Thriller", genreId: 53 },
  { id: "sci-fi", label: "Sci-Fi", genreId: 878 },
  { id: "romance", label: "Romance", genreId: 10749 },
  { id: "comedy", label: "Comedy", genreId: 35 },
];

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);

  const [selectedCategory, setSelectedCategory] = useState<string>("now-playing");
  const [categoryMovies, setCategoryMovies] = useState<TmdbMovie[]>([]);
  const [searchResult, setSearchResult] = useState<TmdbMovie[]>([]);
  const [query, setQuery] = useState("");
  const [loadingCategory, setLoadingCategory] = useState(true);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCategory = useCallback(async (categoryId: string) => {
    const cat = CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0];
    setLoadingCategory(true);
    setError(null);
    try {
      const data =
        cat.genreId === null
          ? await getNowPlatingMovies()
          : await discoverMoreMoviesByGenres([cat.genreId]);
      setCategoryMovies(data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load movies.");
    } finally {
      setLoadingCategory(false);
    }
  }, []);

  useEffect(() => {
    loadCategory(selectedCategory);
  }, [loadCategory, selectedCategory]);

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
        if (!cancelled) setError(e?.message ?? "Search failed.");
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
  const movies = isSearching ? searchResult : categoryMovies;
  const loading = isSearching ? loadingSearch : loadingCategory;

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

  return (
    <GlassBackground>
      <GlassHeader
        title="Explore"
        subtitle="Find your next favourite movie."
        scrollY={scrollY}
      />

      <View style={styles.controlsWrap}>
        <GlassInput
          value={query}
          onChangeText={handleQueryChange}
          placeholder="Search movies by title..."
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

        {!isSearching ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
          >
            {CATEGORIES.map((cat) => (
              <GlassChip
                key={cat.id}
                label={cat.label}
                selected={selectedCategory === cat.id}
                onPress={() => setSelectedCategory(cat.id)}
              />
            ))}
          </ScrollView>
        ) : (
          <Text style={styles.searchStatus}>
            {loadingSearch
              ? "Searching..."
              : `${searchResult.length} result${
                  searchResult.length === 1 ? "" : "s"
                } for "${query.trim()}"`}
          </Text>
        )}
      </View>

      {loading ? (
        <View style={styles.skeletonGrid}>
          <View style={styles.skeletonRow}>
            <GlassSkeleton width="48%" height={250} borderRadius={radius.lg} />
            <GlassSkeleton width="48%" height={250} borderRadius={radius.lg} />
          </View>
          <View style={styles.skeletonRow}>
            <GlassSkeleton width="48%" height={250} borderRadius={radius.lg} />
            <GlassSkeleton width="48%" height={250} borderRadius={radius.lg} />
          </View>
        </View>
      ) : error ? (
        <View style={styles.centerBox}>
          <Text style={styles.emptyTitle}>Couldn&apos;t load movies</Text>
          <Text style={styles.emptyText}>{error}</Text>
          <GlassButton
            title="Retry"
            onPress={() =>
              isSearching
                ? handleQueryChange(query)
                : loadCategory(selectedCategory)
            }
            variant="glass"
            style={styles.retryBtn}
          />
        </View>
      ) : (
        <Animated.FlatList
          style={styles.flex}
          data={movies}
          numColumns={2}
          keyExtractor={(item) => String(item.id)}
          columnWrapperStyle={styles.gridRow}
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={styles.emptyTitle}>
                {isSearching ? "No movies found" : "No movies available"}
              </Text>
              <Text style={styles.emptyText}>
                {isSearching
                  ? "Try searching with a different title."
                  : "Check back shortly or try another category."}
              </Text>
            </View>
          }
          renderItem={({ item, index }) => (
            <View style={styles.gridItem}>
              <PosterGridCard
                id={item.id}
                title={item.title}
                posterPath={item.poster_path}
                releaseDate={item.release_date}
                voteAverage={item.vote_average}
                index={index}
                onPress={() =>
                  router.push({
                    pathname: "/movie/[id]",
                    params: { id: String(item.id) },
                  })
                }
              />
            </View>
          )}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.gridContent,
            { paddingBottom: spacing.tabBarClearance + insets.bottom },
          ]}
        />
      )}
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  controlsWrap: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingTop: 14,
    paddingBottom: 12,
    gap: 12,
  },
  categoryRow: {
    gap: 8,
    paddingVertical: 2,
  },
  searchStatus: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  skeletonGrid: {
    paddingHorizontal: spacing.screenHorizontal,
    gap: 14,
  },
  skeletonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  gridContent: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingTop: 4,
  },
  gridRow: {
    gap: 12,
    marginBottom: 12,
  },
  gridItem: {
    flex: 1,
    maxWidth: "48.5%",
  },
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    paddingVertical: 48,
    gap: 10,
  },
  emptyTitle: {
    ...typography.cardTitle,
  },
  emptyText: {
    ...typography.secondary,
    textAlign: "center",
  },
  retryBtn: {
    marginTop: 6,
    minWidth: 130,
  },
});
