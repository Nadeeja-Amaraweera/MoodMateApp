import { getNowPlatingMovies, TmdbMovie } from "@/services/api/tmdbService";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";

export default function ExploreScreen() {
  const router = useRouter();

  const [latest, setLatest] = useState<TmdbMovie[]>([]);
  const [searchResult, setSearchResult] = useState<TmdbMovie[]>([]);
  const [query, setQuery] = useState("");
  const [loadingLatest, setLoadingLatest] = useState(true);
  const [loadingSeacrh, setLoadingSearch] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(()=>{
    let canceld = false;

    (async()=>{
      try {
        const movies = await getNowPlatingMovies();
        if (!canceld) setLatest(movies)
      } catch (e: any) {
        if (!canceld) setError(e?.message ?? "Faild to load latest movies");
      } finally {
        if (!canceld) setLoadingLatest(false);
      }
    })();

    return ()=>{
      canceld = true;
    };
  });
}