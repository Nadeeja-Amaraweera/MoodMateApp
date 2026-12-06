import MovieList from "@/components/recommendation/MovieList";
import RecommendationHeader from "@/components/recommendation/RecommendationHeader";
import { MoodAnalysis } from "@/features/recommendation/recommendationTypes";
import { TmdbMovie } from "@/services/api/tmdbService";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";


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
            return null;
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
        <ScrollView
        className="flex-1 bg-background"
        contentContainerClassName="px-6 py-8"
        >
            <Text className="mb-1 text-2xl font-bold text-text-main">
                Your matches
            </Text>
            <Text className="mb-5 text-sm text-text-muted">
                {movies.length} movie{movies.length === 1 ? "" : "s"} picked for you
            </Text>

            <RecommendationHeader analysis={analysis}/>

            <MovieList
            movies={movies}
            onMoviePress={(movie)=>
                router.push({
                    pathname: "/movie/[id]",
                    params: {id: String(movie.id)}
                })
            }
            />
        </ScrollView>
    )

}