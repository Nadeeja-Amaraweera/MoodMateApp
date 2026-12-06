import { TmdbMovie } from "@/services/api/tmdbService";
import type { ReactElement } from "react";
import { FlatList } from "react-native";
import MovieCard from "./MovieCard";


type MovieListProps = {
    movies: TmdbMovie[];
    header: ReactElement;
    onMoviePress: (movie: TmdbMovie) => void;
}

export default function MovieList({ movies, header, onMoviePress }: MovieListProps) {
    return(
        <FlatList
        className="flex-1 bg-background"
        data={movies}
        keyExtractor={(item)=> String(item.id)}
        renderItem={({item})=> (
            <MovieCard movie={item} onPress={onMoviePress}/>
        )}
        ListHeaderComponent={header}
        showsVerticalScrollIndicator={false}
        contentContainerClassName="px-6 py-8"
        />
    )
}