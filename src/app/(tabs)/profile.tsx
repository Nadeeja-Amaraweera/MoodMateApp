import FavouriteButton from "@/components/recommendation/FavoriteButton";
import { useAuth } from "@/features/auth/AuthProvider";
import { useAuthActions } from "@/features/auth/useAuth";
import { FavouriteMovie } from "@/features/favourites/favoritesTypes";
import { getPosterUrl } from "@/services/api/tmdbService";
import { getFavourites, removeFavourite } from "@/services/firebase/firestoreService";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  Text,
  View,
} from "react-native";

export default function ProfileScreen() {
  const { user } = useAuth();
  const { signOut } = useAuthActions();
  const router = useRouter();

  const [favorites, setFavorites] = useState<FavouriteMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getFavourites(user.uid);
      setFavorites(data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load favorites.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRemove = useCallback(
    async (movieId: number) => {
      if (!user) return;
      // Optimistic remove
      setFavorites((prev) => prev.filter((f) => f.movieId !== movieId));
      try {
        await removeFavourite(user.uid, movieId);
      } catch {
        load(); // re-sync on failure
      }
    },
    [user, load]
  );

  async function signOutSubmit() {
    await signOut();
    router.replace("/(auth)/login");
  }

  if (!user) return null;

  return (
    <View className="flex-1 bg-background">
      <View className="px-6 pt-8">
        <Text className="text-2xl font-bold text-text-main">Your profile</Text>
        <Text className="mt-1 text-sm text-text-muted">{user.email}</Text>
        <Text className="mt-4 text-lg font-semibold text-text-main">
          Favorites
        </Text>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#E88A5C" />
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-text-muted">{error}</Text>
          <Pressable onPress={load} className="mt-3">
            <Text className="font-semibold text-primary">Retry</Text>
          </Pressable>
        </View>
      ) : favorites.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-text-muted">
            No favorites yet. Tap the heart on any movie to save it !
          </Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => String(item.movieId)}
          contentContainerClassName="px-6 py-4"
          renderItem={({ item }) => {
            const poster = getPosterUrl(item.posterPath);
            return (
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/movie/[id]",
                    params: { id: String(item.movieId) },
                  })
                }
                className="mb-3 flex-row items-center rounded-2xl border border-border bg-surface p-3"
              >
                {poster ? (
                  <Image
                    source={{ uri: poster }}
                    className="h-[96px] w-[66px] rounded-lg"
                  />
                ) : (
                  <View className="h-[96px] w-[66px] rounded-lg bg-primary-soft" />
                )}
                <View className="ml-3 flex-1">
                  <Text className="text-base font-bold text-text-main" numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text className="mt-1 text-xs text-text-muted">
                    {item.releaseDate?.slice(0, 4) ?? "—"} • ★{" "}
                    {item.voteAverage.toFixed(1)}
                  </Text>
                </View>
                <FavouriteButton
                  isFav
                  toggling={false}
                  onPress={() => onRemove(item.movieId)}
                  size="sm"
                />
              </Pressable>
            );
          }}
        />
      )}

      <View className="px-6 pb-6">
        <Pressable
          onPress={signOutSubmit}
          accessibilityRole="button"
          className="items-center rounded-full border border-border bg-surface py-4"
        >
          <Text className="font-semibold text-text-main">Log out</Text>
        </Pressable>
      </View>
    </View>
  );
}