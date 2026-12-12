import {
  animationDurations,
  animationEasing,
  colors,
  pressScale,
  radius,
} from "@/theme";
import { BlurView } from "expo-blur";
import React, { ReactNode } from "react";
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type GlassIconButtonProps = {
  icon: ReactNode;
  onPress: () => void;
  size?: number;
  selected?: boolean;
  disabled?: boolean;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
};

export function GlassIconButton({
  icon,
  onPress,
  size = 42,
  selected = false,
  disabled = false,
  accessibilityLabel,
  style,
}: GlassIconButtonProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (disabled || reducedMotion) return;
    scale.value = withTiming(pressScale.icon, {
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
    <Animated.View style={[animatedStyle, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled, selected }}
        style={[
          styles.button,
          {
            width: size,
            height: size,
            borderRadius: radius.pill,
            borderColor: selected
              ? colors.glassBorderSelected
              : colors.glassBorder,
            backgroundColor: selected
              ? colors.glassStrong
              : colors.glassBackground,
          },
          disabled && styles.disabled,
        ]}
      >
        <BlurView
          intensity={26}
          tint="dark"
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.inner}>{icon}</View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  inner: {
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: {
    opacity: 0.45,
  },
});
