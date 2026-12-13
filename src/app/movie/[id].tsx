import FavouriteButton from "@/components/recommendation/FavoriteButton";
import {
  GlassBackground,
  GlassButton,
  GlassCard,
  GlassChip,
  GlassHeader,
  GlassSkeleton,
} from "@/components/ui";
import { useFavourite } from "@/features/favourites/useFavorites";
import {
  getImdbUrl,
  getMovieDetails,
  getPosterUrl,
  TmdbMovieDetails,
} from "@/services/api/tmdbService";
import { colors, radius, spacing, typography } from "@/theme";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Calendar, Film, Star } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Image, Linking, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import YoutubePlayer from "react-native-youtube-iframe"; // ⬇ NEW

export default function MovieDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const scrollY = useSharedValue(0);

  const [movie, setMovie] = useState<TmdbMovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const numericId = Number(id);
  const { isFav, toggling, toggle } = useFavourite({
    movieId: Number.isFinite(numericId) ? numericId : 0,
    movie: {
      movieId: movie?.id ?? 0,
      title: movie?.title ?? "",
      posterPath: movie?.poster_path ?? null,
      voteAverage: movie?.vote_average ?? 0,
      releaseDate: movie?.release_date ?? "",
    },
  });

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    (async () => {
      try {
        const data = await getMovieDetails(Number(id));
        if (!cancelled) setMovie(data);
      } catch (err: any) {
        if (!cancelled) setError(err?.message ?? "Failed to load movie");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  if (loading) {
    return (
      <GlassBackground>
        <Stack.Screen options={{ headerShown: false }} />
        <GlassHeader title="Movie details" showBack compact />
        <View style={styles.skeletonWrap}>
          <GlassSkeleton width={210} height={310} borderRadius={radius.lg} style={styles.skeletonPoster} />
          <GlassSkeleton width="70%" height={28} />
          <GlassSkeleton width="45%" height={18} />
          <GlassSkeleton width="100%" height={120} borderRadius={radius.lg} />
        </View>
      </GlassBackground>
    );
  }

  if (error || !movie) {
    return (
      <GlassBackground>
        <Stack.Screen options={{ headerShown: false }} />
        <GlassHeader title="Movie details" showBack compact />
        <View style={styles.errorWrap}>
          <Text style={styles.errorText}>{error ?? "Movie not found"}</Text>
          <GlassButton
            title="Go back"
            onPress={() => router.back()}
            variant="glass"
            style={styles.backAction}
          />
        </View>
      </GlassBackground>
    );
  }

  const posterUrl = getPosterUrl(movie.poster_path);
  const releaseYear = movie.release_date?.slice(0, 4) || "—";
  const imdbUrl = getImdbUrl(movie.imdb_id);

  // ⬇ NEW: pick the best YouTube trailer
  const trailer =
    movie.videos?.results?.find(
      (v) => v.site === "YouTube" && v.type === "Trailer" && v.official
    ) ??
    movie.videos?.results?.find(
      (v) => v.site === "YouTube" && v.type === "Trailer"
    ) ??
    movie.videos?.results?.find((v) => v.site === "YouTube");

  const trailerKey = trailer?.key;

  return (
    <GlassBackground>
      <Stack.Screen options={{ headerShown: false }} />
      <GlassHeader
        title={movie.title}
        showBack
        compact
        scrollY={scrollY}
        rightAction={
          <FavouriteButton
            isFav={isFav}
            toggling={toggling}
            onPress={toggle}
            size="sm"
          />
        }
      />

      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 36) },
        ]}
      >
        <View style={styles.heroSection}>
          {posterUrl ? (
            <Image
              source={{ uri: posterUrl }}
              style={styles.poster}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.poster, styles.posterFallback]}>
              <Film size={32} color={colors.textMuted} strokeWidth={1.5} />
              <Text style={styles.noPoster}>No poster</Text>
            </View>
          )}
        </View>

        <GlassCard intensity="default" padding={20} animateOnMount>
          <Text style={styles.title}>{movie.title}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaBadge}>
              <Calendar size={13} color={colors.textSecondary} strokeWidth={1.8} />
              <Text style={styles.metaText}>{releaseYear}</Text>
            </View>

            <View style={styles.metaBadge}>
              <Star
                size={13}
                color={colors.white}
                fill={colors.white}
                strokeWidth={1.8}
              />
              <Text style={styles.ratingText}>
                {movie.vote_average.toFixed(1)}
              </Text>
            </View>

            {movie.runtime ? (
              <View style={styles.metaBadge}>
                <Text style={styles.metaText}>{movie.runtime} min</Text>
              </View>
            ) : null}
          </View>

          {movie.genres && movie.genres.length > 0 ? (
            <View style={styles.genreRow}>
              {movie.genres.map((g) => (
                <GlassChip key={g.id} label={g.name} />
              ))}
            </View>
          ) : null}

          <View style={styles.divider} />

          <Text style={styles.sectionHeading}>Overview</Text>
          <Text style={styles.overview}>
            {movie.overview || "No description available."}
          </Text>

          {/* ⬇ NEW: trailer player */}
          {trailerKey ? (
            <>
              <View style={styles.divider} />
              <Text style={styles.sectionHeading}>Trailer</Text>
              <View style={styles.trailerWrap}>
                <YoutubePlayer
                  height={210}
                  videoId={trailerKey}
                  play={false}
                />
              </View>
            </>
          ) : null}

          <View style={styles.actions}>
            <GlassButton
              title={isFav ? "Saved to Favorites" : "Save to Favorites"}
              onPress={toggle}
              loading={toggling}
              variant={isFav ? "glass" : "primary"}
              style={styles.actionBtn}
            />
            {imdbUrl && (
              <GlassButton
                title="View on IMDb"
                onPress={() => Linking.openURL(imdbUrl)}
                variant="glass"
                style={styles.actionBtn}
              />
            )}
            <GlassButton
              title="Back"
              onPress={() => router.back()}
              variant="glass"
            />
          </View>
        </GlassCard>
      </Animated.ScrollView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingTop: 16,
  },
  heroSection: {
    alignItems: "center",
    marginBottom: 20,
  },
  poster: {
    width: 210,
    height: 315,
    borderRadius: radius.lg,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  posterFallback: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  noPoster: {
    ...typography.caption,
  },
  title: {
    ...typography.screenTitle,
    fontSize: 24,
    lineHeight: 30,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
    marginTop: 12,
  },
  metaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.glassSubtle,
    borderWidth: 1,
    borderColor: colors.glassBorderSubtle,
  },
  metaText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textSecondary,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.white,
  },
  genreRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 16,
  },
  sectionHeading: {
    ...typography.cardTitle,
    marginBottom: 8,
  },
  overview: {
    ...typography.body,
    color: colors.textSecondary,
  },
  trailerWrap: {
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: "#000",
  },
  actions: {
    marginTop: 22,
    gap: 10,
  },
  actionBtn: {
    width: "100%",
  },
  skeletonWrap: {
    flex: 1,
    paddingHorizontal: spacing.screenHorizontal,
    paddingTop: 20,
    alignItems: "center",
    gap: 16,
  },
  skeletonPoster: {
    marginBottom: 6,
  },
  errorWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 16,
  },
  errorText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
  },
  backAction: {
    minWidth: 140,
  },
});