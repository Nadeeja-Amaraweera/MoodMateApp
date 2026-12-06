import { TmdbMovie } from "@/services/api/tmdbService";
import { FlatList } from "react-native";
import MovieCard from "./MovieCard";


type MovieListProps = {
    movies: TmdbMovie[];
    onMoviePress: (movie: TmdbMovie) => void;
}

export default function MovieList({ movies, onMoviePress }: MovieListProps) {
    return(
        <FlatList
        data={movies}
        keyExtractor={(item)=> String(item.id)}
        renderItem={({item})=> (
            <MovieCard movie={item} onPress={onMoviePress}/>
        )}
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-6"
        />
    )
}