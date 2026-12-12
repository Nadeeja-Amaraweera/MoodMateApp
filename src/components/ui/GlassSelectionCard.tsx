import {
  animationDurations,
  animationEasing,
  colors,
  pressScale,
  radius,
  shadows,
} from "@/theme";
import { BlurView } from "expo-blur";
import React, { ReactNode, useEffect } from "react";
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type GlassSelectionCardProps = {
  label: string;
  icon: ReactNode;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function GlassSelectionCard({
  label,
  icon,
  selected,
  onPress,
  accessibilityLabel,
  style,
}: GlassSelectionCardProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const progress = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(selected ? 1 : 0, {
      duration: reducedMotion ? 0 : animationDurations.normal,
      easing: animationEasing.standard,
    });
  }, [progress, reducedMotion, selected]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.glassBorder, colors.glassBorderSelected]
    ),
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.glassBackground, colors.glassStrong]
    ),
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
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={
        accessibilityLabel ?? `${label}${selected ? ", selected" : ""}`
      }
      style={style}
    >
      <Animated.View
        style={[styles.card, shadows.subtle, animatedContainerStyle]}
      >
        <BlurView
          intensity={selected ? 36 : 22}
          tint="dark"
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.inner}>
          <View
            style={[
              styles.iconRing,
              selected ? styles.iconRingSelected : styles.iconRingUnselected,
            ]}
          >
            {icon}
          </View>
          <Text
            numberOfLines={1}
            style={[styles.label, selected && styles.labelSelected]}
          >
            {label}
          </Text>
          {selected ? <View style={styles.selectedDot} /> : null}
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  inner: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 10,
    minHeight: 96,
  },
  iconRing: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    marginBottom: 8,
  },
  iconRingUnselected: {
    backgroundColor: colors.glassSubtle,
    borderColor: colors.glassBorderSubtle,
  },
  iconRingSelected: {
    backgroundColor: colors.glassElevated,
    borderColor: colors.glassBorderSelected,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textSecondary,
    textAlign: "center",
  },
  labelSelected: {
    color: colors.textPrimary,
    fontWeight: "600",
  },
  selectedDot: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.white,
  },
});
