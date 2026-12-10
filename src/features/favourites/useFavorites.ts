import { isFavourite } from "@/services/firebase/firestoreService";
import { useEffect, useState } from "react";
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
}