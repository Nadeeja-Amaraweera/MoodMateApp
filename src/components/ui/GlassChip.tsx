import {
  animationDurations,
  animationEasing,
  colors,
  pressScale,
  radius,
} from "@/theme";
import { BlurView } from "expo-blur";
import React, { ReactNode } from "react";
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type GlassChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  leftIcon?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function GlassChip({
  label,
  selected = false,
  onPress,
  leftIcon,
  style,
}: GlassChipProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!onPress || reducedMotion) return;
    scale.value = withTiming(pressScale.button, {
      duration: animationDurations.fast,
      easing: animationEasing.gentle,
    });
  };

  const handlePressOut = () => {
    if (!onPress || reducedMotion) return;
    scale.value = withTiming(1, {
      duration: animationDurations.fast,
      easing: animationEasing.gentle,
    });
  };

  const inner = (
    <View
      style={[
        styles.chip,
        {
          borderColor: selected
            ? colors.glassBorderSelected
            : colors.glassBorder,
          backgroundColor: selected
            ? colors.glassStrong
            : colors.glassBackground,
        },
        style,
      ]}
    >
      <BlurView
        intensity={selected ? 34 : 20}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.content}>
        {leftIcon ? <View style={styles.icon}>{leftIcon}</View> : null}
        <Text style={[styles.label, selected && styles.labelSelected]}>
          {label}
        </Text>
      </View>
    </View>
  );

  if (!onPress) return inner;

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityState={{ selected }}
      >
        {inner}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    borderRadius: radius.pill,
    overflow: "hidden",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  icon: {
    marginRight: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textSecondary,
  },
  labelSelected: {
    color: colors.textPrimary,
    fontWeight: "600",
  },
});
