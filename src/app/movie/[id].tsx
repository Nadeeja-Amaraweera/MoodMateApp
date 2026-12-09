import { getMovieDetails, getPosterUrl, TmdbMovie } from "@/services/api/tmdbService";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from "react-native";


export default function MovieDetailScreen() {
    const router = useRouter();
    const {id} = useLocalSearchParams<{id: string}>();
    const [movie, setMovie] = useState<TmdbMovie | null>(null);
    const [loading, setLoading] = useState(true)
    const [error , setError] = useState<string | null>(null);


    useEffect(()=>{
        if (!id) return;

        let canceld = false;

        (async ()=>{
            try {
                const data = await getMovieDetails(Number(id));
                if (!canceld) setMovie(data);
            } catch (error: any) {
                if (!canceld) setError(error.message ?? "Faild to load movie")
            } finally {
                if (!canceld) setLoading(false)
            }
        })();

        return () => {
            canceld = true;
        }


    },[id]);

    if (loading) {
        return (
        <View className="flex-1 items-center justify-center bg-background">
            <ActivityIndicator color="#E88A5C"/>
        </View>
        );
    }

    if (error || !movie) {
        return(
            <View className="flex-1 items-center justify-center bg-background px-6">
                <Text className="text-center text-text-muted">
                    {error ?? "Movie not found"}
                </Text>
                <Pressable onPress={() => router.back()} className="mt-4">
                    <Text className="font-semibold text-primary">Go back</Text>
                </Pressable>
            </View>
        )
    }

    const posterUrl = getPosterUrl(movie.poster_path);

    return(
        <ScrollView className="flex-1 bg-background" contentContainerClassName="pb-10">
            <View className="h-64 w-full items-center justify-center bg-primary-soft">
                {posterUrl ? (
                    <Image
                        source={{uri:posterUrl}}
                        className="h-full w-full"
                        resizeMode="cover"
                    />
                ):(
                    <Text className="text-text-muted">
                        No Poster
                    </Text>
                )}
            </View>


            <View className="px-6 pt-4">
                <Text className="text-2xl font-bold text-text-main">{movie.title}</Text>

                <View className="mt-2 flex-row items-center">
                    <Text className="text-sm text-text-muted">
                        {movie.release_date?.slice(0, 4) ?? "-"}
                    </Text>
                    <Text className="mx-2 text-sm text-text-muted">•</Text>
                    <Text className="text-sm font-semibold text-primary">★ {movie.vote_average.toFixed(1)}</Text>
                </View>

                <Text className="mt-4 text-base leading-6 text-text-main">
                    {movie.overview || "No description available"}
                </Text>

                <Pressable 
                onPress={() => {router.back()}}
                className="mt-6 items-center rounded-full bg-primary py-4"
                >
                    <Text className="font-semibold text-text-inverse">Back</Text>
                </Pressable>

            </View>
        </ScrollView>
    )
}