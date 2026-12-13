import { GlassCard } from "@/components/ui";
import { getPosterUrl } from "@/services/api/tmdbService";
import {
  animationDurations,
  animationEasing,
  colors,
  pressScale,
  radius,
  typography,
} from "@/theme";
import { Image } from "expo-image";
import { Film, Heart, Star } from "lucide-react-native";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type PosterGridCardProps = {
  id: number;
  title: string;
  posterPath: string | null;
  releaseDate?: string;
  voteAverage: number;
  subtitle?: string;
  onPress: () => void;
  onRemoveFavourite?: () => void;
  index?: number;
};

export default function PosterGridCard({
  title,
  posterPath,
  releaseDate,
  voteAverage,
  subtitle,
  onPress,
  onRemoveFavourite,
  index = 0,
}: PosterGridCardProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const [imgError, setImgError] = useState(false);

  const posterUrl = getPosterUrl(posterPath);
  const year = releaseDate?.slice(0, 4) || "—";
  const delay = Math.min(index, 8) * 35;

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
    <Animated.View style={[styles.wrapper, animatedStyle]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${year}, rating ${voteAverage.toFixed(1)}`}
      >
        <GlassCard
          intensity="default"
          padding={8}
          cornerRadius={radius.lg}
          animateOnMount
          entranceDelay={delay}
        >
          <View style={styles.posterContainer}>
            {posterUrl && !imgError ? (
              <Image
                source={{ uri: posterUrl }}
                style={styles.poster}
                contentFit="cover"
                cachePolicy="memory-disk"
                transition={150}
                onError={() => setImgError(true)}
              />
            ) : (
              <View style={[styles.poster, styles.posterFallback]}>
                <Film size={24} color={colors.textMuted} strokeWidth={1.6} />
                <Text style={styles.noPoster}>No poster</Text>
              </View>
            )}

            <View style={styles.ratingOverlay}>
              <Star
                size={10}
                color={colors.white}
                fill={colors.white}
                strokeWidth={1.8}
              />
              <Text style={styles.ratingText}>{voteAverage.toFixed(1)}</Text>
            </View>

            {onRemoveFavourite ? (
              <Pressable
                onPress={onRemoveFavourite}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${title} from favorites`}
                style={styles.favBtn}
              >
                <Heart
                  size={14}
                  color={colors.white}
                  fill={colors.white}
                  strokeWidth={1.8}
                />
              </Pressable>
            ) : null}
          </View>

          <View style={styles.meta}>
            <Text style={styles.title} numberOfLines={2}>
              {title}
            </Text>
            <View style={styles.subRow}>
              <Text style={styles.year}>{year}</Text>
              {subtitle ? (
                <>
                  <View style={styles.dot} />
                  <Text style={styles.subtitle} numberOfLines={1}>
                    {subtitle}
                  </Text>
                </>
              ) : null}
            </View>
          </View>
        </GlassCard>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  posterContainer: {
    width: "100%",
    aspectRatio: 2 / 3,
    borderRadius: radius.md,
    overflow: "hidden",
    backgroundColor: colors.backgroundSecondary,
    position: "relative",
  },
  poster: {
    width: "100%",
    height: "100%",
  },
  posterFallback: {
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.glassBorderSubtle,
    borderRadius: radius.md,
  },
  noPoster: {
    fontSize: 11,
    color: colors.textMuted,
  },
  ratingOverlay: {
    position: "absolute",
    top: 8,
    left: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: "rgba(5,5,8,0.78)",
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.white,
  },
  favBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: "rgba(5,5,8,0.78)",
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  meta: {
    paddingHorizontal: 4,
    paddingTop: 10,
    paddingBottom: 4,
  },
  title: {
    ...typography.cardTitle,
    fontSize: 14,
    lineHeight: 19,
  },
  subRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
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
    marginHorizontal: 6,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
});

