import {
  animationDurations,
  animationEasing,
  colors,
  GlassIntensity,
  glassTokens,
  radius,
  shadows,
} from "@/theme";
import { BlurView } from "expo-blur";
import React, { ReactNode, useEffect } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

type GlassCardProps = {
  children: ReactNode;
  intensity?: GlassIntensity;
  selected?: boolean;
  cornerRadius?: number;
  padding?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  animateOnMount?: boolean;
  entranceDelay?: number;
};

export function GlassCard({
  children,
  intensity = "default",
  selected = false,
  cornerRadius = radius.lg,
  padding = 16,
  style,
  contentStyle,
  animateOnMount = false,
  entranceDelay = 0,
}: GlassCardProps) {
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(animateOnMount && !reducedMotion ? 0 : 1);
  const translateY = useSharedValue(animateOnMount && !reducedMotion ? 12 : 0);

  useEffect(() => {
    if (!animateOnMount || reducedMotion) {
      opacity.value = 1;
      translateY.value = 0;
      return;
    }
    opacity.value = withDelay(
      entranceDelay,
      withTiming(1, {
        duration: animationDurations.entrance,
        easing: animationEasing.standard,
      })
    );
    translateY.value = withDelay(
      entranceDelay,
      withTiming(0, {
        duration: animationDurations.entrance,
        easing: animationEasing.standard,
      })
    );
  }, [animateOnMount, entranceDelay, opacity, reducedMotion, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const token = glassTokens[intensity];
  const borderColor = selected ? colors.glassBorderSelected : token.borderColor;
  const backgroundColor = selected ? colors.glassStrong : token.backgroundColor;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        shadows.card,
        { borderRadius: cornerRadius, borderColor },
        animatedStyle,
        style,
      ]}
    >
      <BlurView
        intensity={token.blurIntensity}
        tint="dark"
        style={[StyleSheet.absoluteFill, { borderRadius: cornerRadius }]}
      />
      <View
        style={[
          styles.inner,
          {
            backgroundColor,
            padding,
            borderRadius: cornerRadius,
          },
          contentStyle,
        ]}
      >
        {children}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderWidth: 1,
    overflow: "hidden",
    backgroundColor: "rgba(16,16,16,0.55)",
  },
  inner: {
    width: "100%",
  },
});
