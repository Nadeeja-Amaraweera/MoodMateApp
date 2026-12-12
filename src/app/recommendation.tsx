import MovieList from "@/components/recommendation/MovieList";
import RecommendationHeader from "@/components/recommendation/RecommendationHeader";
import {
  GlassBackground,
  GlassButton,
  GlassChip,
  GlassHeader,
} from "@/components/ui";
import { MoodAnalysis } from "@/features/recommendation/recommendationTypes";
import { TmdbMovie } from "@/services/api/tmdbService";
import { typography } from "@/theme";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSharedValue } from "react-native-reanimated";

type FilterMode = "all" | "top-rated";

export default function RecommendationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ analysis: string; movies: string }>();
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

  const displayedMovies = useMemo(() => {
    if (filterMode === "top-rated") {
      return movies.filter((m) => m.vote_average >= 7.0);
    }
    return movies;
  }, [filterMode, movies]);

  if (!analysis) {
    return (
      <GlassBackground>
        <Stack.Screen options={{ headerShown: false }} />
        <GlassHeader title="Your matches" showBack compact />
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No mood analysis found</Text>
          <Text style={styles.emptySubtitle}>
            Go back and select your moods to get tailored film matches.
          </Text>
          <GlassButton
            title="Go back"
            onPress={() => router.back()}
            variant="glass"
            style={styles.backBtn}
          />
        </View>
      </GlassBackground>
    );
  }

  return (
    <GlassBackground>
      <Stack.Screen options={{ headerShown: false }} />
      <GlassHeader
        title="Your matches"
        subtitle={`${displayedMovies.length} film${
          displayedMovies.length === 1 ? "" : "s"
        } curated for your mood`}
        showBack
        compact
        scrollY={scrollY}
      />

      <MovieList
        movies={displayedMovies}
        scrollY={scrollY}
        header={
          <View>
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
        onMoviePress={(movie) =>
          router.push({
            pathname: "/movie/[id]",
            params: { id: String(movie.id) },
          })
        }
      />
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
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
    minWidth: 140,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
});
