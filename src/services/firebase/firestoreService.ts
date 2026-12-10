import { FavouriteMovie } from '@/features/favourites/favoritesTypes';
import { collection, deleteDoc, doc, getDoc, getDocs, getFirestore, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore';
import app from './config';

export const db = getFirestore(app);


function favouriteRef(userId: string){
    return collection(db, "users", userId, "favourites")
}

export async function addFavorite(
    userId: string,
    movie: Omit<FavouriteMovie, "savedAt">
): Promise<void> {
    const ref = doc(favouriteRef(userId), String(movie.movieId));

    await setDoc(ref,{
        ...movie,
        savedAt: serverTimestamp(),
    });
}

export async function removeFavourite(
    userId: string,
    movieId: number
): Promise<void>{
    const ref = doc(favouriteRef(userId), String(movieId))
    await deleteDoc(ref);
}

export async function isFavourite(
    userId: string,
    movieId: number
): Promise<boolean>{
    const ref = doc(favouriteRef(userId), String(movieId))
    const snap = await getDoc(ref);
    return snap.exists();
}

export async function getFavourites(userId:string) : Promise<FavouriteMovie[]> {
    const q = query(favouriteRef(userId), orderBy("savedAt", "desc"));
    const snap = await getDocs(q);

    return snap.docs.map((d)=>{
        const data = d.data();

        return {
            movieId: data.movieId,
            title: data.title,
            posterPath: data.posterPath ?? null,
            voteAverage: data.voteAverage ?? 0,
            releaseDare: data.releaseDate ?? "",
            savedAt: data.savedAt?.toDate?.() ?? new Date(),
        };
    });
}
