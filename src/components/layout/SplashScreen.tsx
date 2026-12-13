import { CINEMATIC_BG_SOURCE } from "@/components/layout/CinematicBackground";
import { animationDurations, animationEasing, colors } from "@/theme";
import { Image } from "expo-image";
import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from "react-native-svg";

type SplashScreenProps = {
  onReady?: () => void;
};

function MovieReelLogo() {
  return (
    <Svg width={96} height={96} viewBox="0 0 96 96" fill="none">
      <Defs>
        <RadialGradient id="reelGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#818CF8" stopOpacity={0.28} />
          <Stop offset="70%" stopColor="#6366F1" stopOpacity={0.08} />
          <Stop offset="100%" stopColor="#000000" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      {/* Subtle indigo/purple ambient lighting behind reel */}
      <Circle cx="48" cy="48" r="46" fill="url(#reelGlow)" />

      {/* Outer reel rim */}
      <Circle
        cx="48"
        cy="48"
        r="32"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        fill="rgba(16, 16, 22, 0.85)"
      />
      <Circle
        cx="48"
        cy="48"
        r="26"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1"
      />

      {/* Film reel cutouts */}
      <Circle
        cx="48"
        cy="29"
        r="5"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="1.8"
        fill="rgba(255,255,255,0.08)"
      />
      <Circle
        cx="66"
        cy="42"
        r="5"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="1.8"
        fill="rgba(255,255,255,0.08)"
      />
      <Circle
        cx="59"
        cy="63"
        r="5"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="1.8"
        fill="rgba(255,255,255,0.08)"
      />
      <Circle
        cx="37"
        cy="63"
        r="5"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="1.8"
        fill="rgba(255,255,255,0.08)"
      />
      <Circle
        cx="30"
        cy="42"
        r="5"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="1.8"
        fill="rgba(255,255,255,0.08)"
      />

      {/* Center hub */}
      <Circle cx="48" cy="48" r="6" fill="#FFFFFF" />
      <Circle cx="48" cy="48" r="2.2" fill="#050508" />

      {/* Golden sparkle details */}
      <Path
        d="M77 16L78.6 20.4L83 22L78.6 23.6L77 28L75.4 23.6L71 22L75.4 20.4L77 16Z"
        fill="#FACC15"
      />
      <Path
        d="M19 68L20 70.8L22.8 71.8L20 72.8L19 75.6L18 72.8L15.2 71.8L18 70.8L19 68Z"
        fill="#FDE047"
      />
    </Svg>
  );
}

function CircularSpinner() {
  const reducedMotion = useReducedMotion();
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    rotation.value = withRepeat(
      withTiming(360, {
        duration: 950,
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, [reducedMotion, rotation]);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View style={spinStyle}>
      <Svg width={28} height={28} viewBox="0 0 28 28" fill="none">
        <Circle
          cx="14"
          cy="14"
          r="11"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="2.5"
        />
        <Path
          d="M14 3A11 11 0 0 1 25 14"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

export function SplashScreen({ onReady }: SplashScreenProps) {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();

  const bgOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const logoOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const logoScale = useSharedValue(reducedMotion ? 1 : 0.9);
  const titleOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const subtitleOpacity = useSharedValue(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) return;

    bgOpacity.value = withTiming(1, {
      duration: animationDurations.entrance,
      easing: animationEasing.standard,
    });
    logoOpacity.value = withDelay(
      60,
      withTiming(1, {
        duration: animationDurations.entrance,
        easing: animationEasing.standard,
      })
    );
    logoScale.value = withDelay(
      60,
      withTiming(1, {
        duration: animationDurations.slow,
        easing: animationEasing.standard,
      })
    );
    titleOpacity.value = withDelay(
      140,
      withTiming(1, {
        duration: animationDurations.normal,
        easing: animationEasing.standard,
      })
    );
    subtitleOpacity.value = withDelay(
      230,
      withTiming(1, {
        duration: animationDurations.normal,
        easing: animationEasing.standard,
      })
    );
  }, [
    bgOpacity,
    logoOpacity,
    logoScale,
    reducedMotion,
    subtitleOpacity,
    titleOpacity,
  ]);

  const bgAnimStyle = useAnimatedStyle(() => ({
    opacity: bgOpacity.value,
  }));

  const logoAnimStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const titleAnimStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
  }));

  const subtitleAnimStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
  }));

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.bgLayer, bgAnimStyle]}>
        <Image
          source={CINEMATIC_BG_SOURCE}
          contentFit="cover"
          cachePolicy="memory-disk"
          priority="high"
          transition={0}
          onLoadEnd={onReady}
          onError={onReady}
          style={styles.bgImage}
        />
        <View style={styles.overlay} />
      </Animated.View>

      <View
        style={[
          styles.content,
          {
            paddingTop: Math.max(insets.top, 24),
            paddingBottom: Math.max(insets.bottom + 28, 44),
          },
        ]}
      >
        <View style={styles.centerSpacer} />

        <View style={styles.centerBlock}>
          <Animated.View style={logoAnimStyle}>
            <MovieReelLogo />
          </Animated.View>

          <Animated.Text style={[styles.title, titleAnimStyle]}>
            MoodMate ✨
          </Animated.Text>

          <Animated.Text style={[styles.subtitle, subtitleAnimStyle]}>
            Let&apos;s find the perfect film for your mood.
          </Animated.Text>
        </View>

        <View style={styles.loaderArea}>
          <CircularSpinner />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
  bgLayer: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  bgImage: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(5, 5, 8, 0.78)",
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    alignItems: "center",
    justifyContent: "space-between",
  },
  centerSpacer: {
    height: 28,
  },
  centerBlock: {
    alignItems: "center",
  },
  title: {
    marginTop: 18,
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 40,
    letterSpacing: 0.6,
    color: colors.white,
    textAlign: "center",
  },
  subtitle: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: "500",
    lineHeight: 22,
    color: colors.textSecondary,
    textAlign: "center",
    maxWidth: 280,
  },
  loaderArea: {
    alignItems: "center",
    justifyContent: "center",
    height: 36,
  },
});

