import PosterGridCard from "@/components/recommendation/PosterGridCard";
import RecommendationHeader from "@/components/recommendation/RecommendationHeader";
import {
  GlassBackground,
  GlassButton,
  GlassCard,
  GlassChip,
  GlassHeader,
} from "@/components/ui";
import { MoodAnalysis } from "@/features/recommendation/recommendationTypes";
import { TmdbMovie } from "@/services/api/tmdbService";
import { colors, spacing, typography } from "@/theme";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { SlidersHorizontal } from "lucide-react-native";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type FilterMode = "all" | "top-rated";

export default function RecommendationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    analysis: string;
    movies: string;
    selectedMoods?: string;
    feelings?: string;
  }>();
  const scrollY = useSharedValue(0);
  const [filterMode, setFilterMode] = useState<FilterMode>("all");

  const analysis: MoodAnalysis | null = useMemo(() => {
    try {
      return params.analysis ? JSON.parse(params.analysis) : null;
    } catch {
      return null;
    }
  }, [params.analysis]);

  const movies: TmdbMovie[] = useMemo(() => {
    try {
      return params.movies ? JSON.parse(params.movies) : [];
    } catch {
      return [];
    }
  }, [params.movies]);

  const selectedMoods: string[] = useMemo(() => {
    try {
      return params.selectedMoods ? JSON.parse(params.selectedMoods) : [];
    } catch {
      return [];
    }
  }, [params.selectedMoods]);

  const displayedMovies = useMemo(() => {
    if (filterMode === "top-rated") {
      return movies.filter((m) => m.vote_average >= 7.0);
    }
    return movies;
  }, [filterMode, movies]);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  if (!analysis) {
    return (
      <GlassBackground>
        <Stack.Screen options={{ headerShown: false }} />
        <GlassHeader title="Made for Your Mood" showBack compact />
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No mood analysis found</Text>
          <Text style={styles.emptySubtitle}>
            Go back and select your moods to get tailored film matches.
          </Text>
          <GlassButton
            title="Modify Mood"
            onPress={() => router.back()}
            variant="glass"
            style={styles.backBtn}
          />
        </View>
      </GlassBackground>
    );
  }

  const primaryGenreLabel = analysis.genres[0];

  return (
    <GlassBackground>
      <Stack.Screen options={{ headerShown: false }} />
      <GlassHeader
        title="Made for Your Mood"
        subtitle={`${displayedMovies.length} film${
          displayedMovies.length === 1 ? "" : "s"
        } curated for you`}
        showBack
        compact
        scrollY={scrollY}
      />

      <Animated.FlatList
        style={styles.flex}
        data={displayedMovies}
        numColumns={2}
        keyExtractor={(item) => String(item.id)}
        columnWrapperStyle={styles.gridRow}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.gridContent,
          { paddingBottom: Math.max(insets.bottom + 24, 36) },
        ]}
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            {selectedMoods.length > 0 || params.feelings ? (
              <GlassCard intensity="subtle" padding={16} style={styles.summaryCard}>
                <View style={styles.summaryTop}>
                  <Text style={styles.summaryLabel}>Your mood input</Text>
                  <GlassChip
                    label="Modify Mood"
                    onPress={() => router.back()}
                    leftIcon={
                      <SlidersHorizontal
                        size={12}
                        color={colors.textSecondary}
                      />
                    }
                  />
                </View>

                {selectedMoods.length > 0 ? (
                  <View style={styles.moodChips}>
                    {selectedMoods.map((mood) => (
                      <GlassChip key={mood} label={mood} selected />
                    ))}
                  </View>
                ) : null}

                {params.feelings ? (
                  <Text style={styles.feelingsQuote} numberOfLines={3}>
                    &ldquo;{params.feelings}&rdquo;
                  </Text>
                ) : null}
              </GlassCard>
            ) : null}

            <RecommendationHeader analysis={analysis} />

            <View style={styles.filterRow}>
              <GlassChip
                label={`All (${movies.length})`}
                selected={filterMode === "all"}
                onPress={() => setFilterMode("all")}
              />
              <GlassChip
                label="Top Rated (7.0+)"
                selected={filterMode === "top-rated"}
                onPress={() => setFilterMode("top-rated")}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No matching films</Text>
            <Text style={styles.emptySubtitle}>
              Try switching back to All or modifying your mood selection.
            </Text>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footerWrap}>
            <GlassButton
              title="Discover Another Recommendation"
              onPress={() => router.back()}
              variant="glass"
            />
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
              subtitle={primaryGenreLabel}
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
      />
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  gridContent: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingTop: 14,
  },
  headerWrap: {
    marginBottom: 4,
  },
  summaryCard: {
    marginBottom: 14,
  },
  summaryTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  summaryLabel: {
    ...typography.label,
  },
  moodChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  feelingsQuote: {
    ...typography.secondary,
    fontStyle: "italic",
    marginTop: 10,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  gridRow: {
    gap: 12,
    marginBottom: 12,
  },
  gridItem: {
    flex: 1,
    maxWidth: "48.5%",
  },
  footerWrap: {
    marginTop: 12,
    marginBottom: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  emptyBox: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyTitle: {
    ...typography.sectionTitle,
    marginBottom: 8,
  },
  emptySubtitle: {
    ...typography.secondary,
    textAlign: "center",
    marginBottom: 20,
  },
  backBtn: {
    minWidth: 160,
  },
});
