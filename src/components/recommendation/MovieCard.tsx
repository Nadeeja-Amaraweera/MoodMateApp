import { GlassCard } from "@/components/ui";
import { getPosterUrl, TmdbMovie } from "@/services/api/tmdbService";
import {
  animationDurations,
  animationEasing,
  colors,
  pressScale,
  radius,
  typography,
} from "@/theme";
import { Film, Star } from "lucide-react-native";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type MovieCardProps = {
  movie: TmdbMovie;
  onPress: (movie: TmdbMovie) => void;
  index?: number;
};

export default function MovieCard({ movie, onPress, index = 0 }: MovieCardProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const posterUrl = getPosterUrl(movie.poster_path);
  const year = movie.release_date?.slice(0, 4) || "—";
  const delay = Math.min(index, 6) * 45;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (reducedMotion) return;
    scale.value = withTiming(pressScale.card, {
      duration: animationDurations.fast,
      easing: animationEasing.gentle,
    });
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    scale.value = withTiming(1, {
      duration: animationDurations.fast,
      easing: animationEasing.gentle,
    });
  };

  return (
    <Animated.View style={[styles.outer, animatedStyle]}>
      <Pressable
        onPress={() => onPress(movie)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={`${movie.title}, ${year}, rating ${movie.vote_average.toFixed(1)}`}
      >
        <GlassCard
          intensity="default"
          padding={12}
          animateOnMount
          entranceDelay={delay}
        >
          <View style={styles.row}>
            {posterUrl ? (
              <Image
                source={{ uri: posterUrl }}
                style={styles.poster}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.poster, styles.posterFallback]}>
                <Film size={22} color={colors.textMuted} strokeWidth={1.6} />
                <Text style={styles.noPosterText}>No poster</Text>
              </View>
            )}

            <View style={styles.infoCol}>
              <Text style={styles.title} numberOfLines={2}>
                {movie.title}
              </Text>

              <View style={styles.metaRow}>
                <Text style={styles.year}>{year}</Text>
                <View style={styles.dot} />
                <View style={styles.ratingPill}>
                  <Star
                    size={11}
                    color={colors.white}
                    fill={colors.white}
                    strokeWidth={1.8}
                  />
                  <Text style={styles.ratingText}>
                    {movie.vote_average.toFixed(1)}
                  </Text>
                </View>
              </View>

              <Text style={styles.overview} numberOfLines={3}>
                {movie.overview || "No description available."}
              </Text>
            </View>
          </View>
        </GlassCard>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: {
    marginBottom: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  poster: {
    width: 84,
    height: 124,
    borderRadius: radius.sm,
    backgroundColor: colors.backgroundSecondary,
  },
  posterFallback: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.glassBorderSubtle,
    gap: 6,
  },
  noPosterText: {
    fontSize: 10,
    color: colors.textMuted,
  },
  infoCol: {
    flex: 1,
    marginLeft: 14,
  },
  title: {
    ...typography.cardTitle,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  year: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.textMuted,
    marginHorizontal: 8,
  },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.glassStrong,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.white,
  },
  overview: {
    ...typography.secondary,
    marginTop: 8,
  },
});
