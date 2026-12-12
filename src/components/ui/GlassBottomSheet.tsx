import { animationDurations, animationEasing, colors, radius, shadows, typography } from "@/theme";
import { BlurView } from "expo-blur";
import React, { ReactNode, useEffect } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type GlassBottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
};

export function GlassBottomSheet({
  visible,
  onClose,
  title,
  children,
}: GlassBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const translateY = useSharedValue(48);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, {
        duration: reducedMotion ? 0 : animationDurations.normal,
        easing: animationEasing.standard,
      });
      translateY.value = withTiming(0, {
        duration: reducedMotion ? 0 : animationDurations.entrance,
        easing: animationEasing.standard,
      });
    } else {
      opacity.value = 0;
      translateY.value = 48;
    }
  }, [opacity, reducedMotion, translateY, visible]);

  const sheetAnimStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <Animated.View
          style={[
            styles.sheet,
            shadows.floating,
            { paddingBottom: Math.max(insets.bottom, 20) },
            sheetAnimStyle,
          ]}
        >
          <BlurView
            intensity={48}
            tint="dark"
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.inner}>
            <View style={styles.handle} />
            {title ? <Text style={styles.title}>{title}</Text> : null}
            {children}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlayBackdrop,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: "rgba(16,16,16,0.88)",
    overflow: "hidden",
  },
  inner: {
    paddingHorizontal: 22,
    paddingTop: 12,
  },
  handle: {
    alignSelf: "center",
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.24)",
    marginBottom: 16,
  },
  title: {
    ...typography.sectionTitle,
    marginBottom: 12,
  },
});
