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
          padding={10}
          animateOnMount
          entranceDelay={delay}
        >
          <View style={styles.content}>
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
            </View>
          </View>
        </GlassCard>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    marginBottom: 14,
  },
  content: {
    width: "100%",
  },
  poster: {
    width: "100%",
    aspectRatio: 2 / 3,
    borderRadius: radius.md,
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
    marginTop: 10,
  },
  title: {
    ...typography.label,
    color: colors.textPrimary,
    minHeight: 36,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  year: {
    ...typography.caption,
    color: colors.textSecondary,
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
    fontSize: 10,
    fontWeight: "600",
    color: colors.white,
  },
});
