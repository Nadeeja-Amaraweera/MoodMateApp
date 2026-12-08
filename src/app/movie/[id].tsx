import { getMovieDetails, TmdbMovie } from "@/services/api/tmdbService";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";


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


    },[id])
}