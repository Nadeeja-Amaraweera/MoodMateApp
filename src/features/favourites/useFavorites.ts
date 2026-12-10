import { addFavorite, isFavourite, removeFavourite } from "@/services/firebase/firestoreService";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../auth/AuthProvider";
import { FavouriteMovie } from "./favoritesTypes";

type UseFavouriteProps = {
    movieId: number;
    movie: Omit<FavouriteMovie, "savedAt">
}


export function useFavourite({movieId, movie}: UseFavouriteProps){
    const {user} = useAuth();
    const [isFav, setIsFav] = useState(false);
    const [loading, setLoading] = useState(false);
    const [toggling, setToggling] = useState(false);


    useEffect(() =>{
        if (!user) {
            setIsFav(false);
            setLoading(false);
            return;
        }

        let cancelled = false;

        (async ()=>{
            try {
                const res = await isFavourite(user.uid , movieId);
                if (!cancelled) setIsFav(res);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return ()=> {
            cancelled = true;
        };
    },[user, movieId])

    const toggle = useCallback(async ()=>{
        if (!user || toggling) return;
        setToggling(true);

        const next = !isFav;
        setIsFav(next);

        try {
            if (next) {
                await addFavorite(user.uid, movie);
            } else {
                await removeFavourite(user.uid, movieId);
            }
        } catch (error) {
            setIsFav(!next);
            throw error;
        } finally {
            setToggling(false);
        }
    }, [user,toggling,isFav,movie,movieId]);

    return {isFav, loading, toggling, toggle};
}