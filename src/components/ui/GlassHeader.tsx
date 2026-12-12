import { animationDurations, animationEasing, colors, spacing } from "@/theme";
import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import React, { ReactNode, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassIconButton } from "./GlassIconButton";

type GlassHeaderProps = {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  rightAction?: ReactNode;
  scrollY?: SharedValue<number>;
  compact?: boolean;
};

export function GlassHeader({
  title,
  subtitle,
  showBack = false,
  onBackPress,
  rightAction,
  scrollY,
  compact = false,
}: GlassHeaderProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const headerOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const headerTranslateY = useSharedValue(reducedMotion ? 0 : 10);
  const titleOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const actionOpacity = useSharedValue(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) {
      headerOpacity.value = 1;
      headerTranslateY.value = 0;
      titleOpacity.value = 1;
      actionOpacity.value = 1;
      return;
    }

    headerOpacity.value = withTiming(1, {
      duration: animationDurations.entrance,
      easing: animationEasing.standard,
    });
    headerTranslateY.value = withTiming(0, {
      duration: animationDurations.entrance,
      easing: animationEasing.standard,
    });
    titleOpacity.value = withDelay(
      60,
      withTiming(1, {
        duration: animationDurations.normal,
        easing: animationEasing.standard,
      })
    );
    actionOpacity.value = withDelay(
      120,
      withTiming(1, {
        duration: animationDurations.normal,
        easing: animationEasing.standard,
      })
    );
  }, [actionOpacity, headerOpacity, headerTranslateY, reducedMotion, titleOpacity]);

  const containerAnimStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerTranslateY.value }],
  }));

  const titleAnimStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
  }));

  const actionAnimStyle = useAnimatedStyle(() => ({
    opacity: actionOpacity.value,
  }));

  const scrollBlurStyle = useAnimatedStyle(() => {
    if (!scrollY) {
      return { opacity: 0.72 };
    }
    const progress = interpolate(
      scrollY.value,
      [0, 48],
      [0, 1],
      Extrapolation.CLAMP
    );
    return {
      opacity: progress,
    };
  });

  const scrollBorderStyle = useAnimatedStyle(() => {
    if (!scrollY) {
      return { opacity: 0.55 };
    }
    const progress = interpolate(
      scrollY.value,
      [0, 48],
      [0, 1],
      Extrapolation.CLAMP
    );
    return {
      opacity: progress,
    };
  });

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  return (
    <Animated.View
      style={[
        styles.wrapper,
        { paddingTop: Math.max(insets.top, 12) },
        containerAnimStyle,
      ]}
    >
      {/* Frosted glass layer that smoothly intensifies on scroll */}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, scrollBlurStyle]}
      >
        <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={styles.glassOverlay} />
      </Animated.View>

      <View style={[styles.row, compact && styles.compactRow]}>
        <View style={styles.leftSection}>
          {showBack ? (
            <GlassIconButton
              icon={<ArrowLeft size={19} color={colors.white} strokeWidth={2} />}
              onPress={handleBack}
              accessibilityLabel="Go back"
              size={40}
              style={styles.backBtn}
            />
          ) : null}

          <Animated.View style={[styles.titleBlock, titleAnimStyle]}>
            <Animated.Text
              numberOfLines={1}
              style={compact ? styles.compactTitle : styles.title}
            >
              {title}
            </Animated.Text>
            {subtitle ? (
              <Animated.Text numberOfLines={2} style={styles.subtitle}>
                {subtitle}
              </Animated.Text>
            ) : null}
          </Animated.View>
        </View>

        {rightAction ? (
          <Animated.View style={[styles.rightSection, actionAnimStyle]}>
            {rightAction}
          </Animated.View>
        ) : null}
      </View>

      <Animated.View style={[styles.bottomBorder, scrollBorderStyle]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    zIndex: 20,
    backgroundColor: "transparent",
  },
  glassOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(5,5,5,0.72)",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.screenHorizontal,
    paddingTop: 8,
    paddingBottom: 14,
    minHeight: 58,
  },
  compactRow: {
    paddingTop: 4,
    paddingBottom: 12,
    minHeight: 52,
  },
  leftSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  backBtn: {
    marginRight: 12,
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 33,
    letterSpacing: -0.5,
    color: colors.textPrimary,
  },
  compactTitle: {
    fontSize: 19,
    fontWeight: "600",
    lineHeight: 24,
    letterSpacing: -0.2,
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: 3,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  rightSection: {
    marginLeft: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  bottomBorder: {
    height: 1,
    width: "100%",
    backgroundColor: colors.divider,
  },
});
