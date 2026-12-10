
import MovieList from "@/components/recommendation/MovieList";
import RecommendationHeader from "@/components/recommendation/RecommendationHeader";
import { MoodAnalysis } from "@/features/recommendation/recommendationTypes";
import { TmdbMovie } from "@/services/api/tmdbService";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import { Text, View } from "react-native";


export default function RecommendationScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{analysis: string; movies:string}>();

    const analysis: MoodAnalysis | null = useMemo(() => {
        try {
            return params.analysis ? JSON.parse(params.analysis) : null;
        } catch (error) {
            return null;
        }
    },[params.analysis])

    const movies: TmdbMovie[] = useMemo(()=>{
        try {
            return params.movies ? JSON.parse(params.movies) : [];
        } catch (error) {
            return [];
        }
    },[params.movies])

    if (!analysis) {
        return(
            <View className="flex-1 items-center justify-center bg-background px-6">
                <Text className="text-text-muted">No analysis found.</Text>
            </View>
        );
    }

    return (
    <>
      {/* Native header for this screen */}
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Your matches",
          headerBackTitle: "Back",
        }}
      />

      <MovieList
        movies={movies}
        header={
          <View className="mb-4">
            <Text className="text-sm text-text-muted">
              {movies.length} movie{movies.length === 1 ? "" : "s"} picked for you
            </Text>
            <RecommendationHeader analysis={analysis} />
          </View>
        }
        onMoviePress={(movie) =>
          router.push({
            pathname: "/movie/[id]",
            params: { id: String(movie.id) },
          })
        }
      />
    </>
  );

}