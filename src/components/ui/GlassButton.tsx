import {
  animationDurations,
  animationEasing,
  colors,
  pressScale,
  radius,
  shadows,
} from "@/theme";
import { BlurView } from "expo-blur";
import React, { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type GlassButtonVariant = "primary" | "glass" | "ghost";

type GlassButtonProps = {
  title: string;
  onPress: () => void;
  variant?: GlassButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function GlassButton({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  style,
  accessibilityLabel,
}: GlassButtonProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const isDisabled = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (isDisabled || reducedMotion) return;
    scale.value = withTiming(pressScale.button, {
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

  const isPrimary = variant === "primary";
  const isGhost = variant === "ghost";

  return (
    <Animated.View style={[animatedStyle, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? title}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        style={[
          styles.base,
          !isGhost && shadows.subtle,
          isPrimary
            ? styles.primary
            : isGhost
            ? styles.ghost
            : styles.glass,
          isDisabled && styles.disabled,
        ]}
      >
        {variant === "glass" && (
          <BlurView
            intensity={28}
            tint="dark"
            style={StyleSheet.absoluteFill}
          />
        )}
        <View style={styles.content}>
          {loading ? (
            <ActivityIndicator
              color={isPrimary ? colors.textInverse : colors.textPrimary}
              size="small"
            />
          ) : (
            <>
              {leftIcon ? <View style={styles.iconLeft}>{leftIcon}</View> : null}
              <Text
                style={[
                  styles.text,
                  isPrimary ? styles.primaryText : styles.glassText,
                ]}
              >
                {title}
              </Text>
              {rightIcon ? (
                <View style={styles.iconRight}>{rightIcon}</View>
              ) : null}
            </>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.pill,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 22,
  },
  primary: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.white,
  },
  glass: {
    backgroundColor: colors.glassStrong,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  ghost: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "transparent",
  },
  disabled: {
    opacity: 0.45,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 0.1,
  },
  primaryText: {
    color: colors.textInverse,
  },
  glassText: {
    color: colors.textPrimary,
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
