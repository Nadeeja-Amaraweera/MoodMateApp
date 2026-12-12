import { animationDurations, animationEasing, colors, radius, shadows, typography } from "@/theme";
import { BlurView } from "expo-blur";
import { X } from "lucide-react-native";
import React, { ReactNode, useEffect } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { GlassIconButton } from "./GlassIconButton";

type GlassModalProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
};

export function GlassModal({
  visible,
  onClose,
  title,
  subtitle,
  children,
}: GlassModalProps) {
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.95);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, {
        duration: reducedMotion ? 0 : animationDurations.normal,
        easing: animationEasing.standard,
      });
      scale.value = withTiming(1, {
        duration: reducedMotion ? 0 : animationDurations.normal,
        easing: animationEasing.standard,
      });
    } else {
      opacity.value = 0;
      scale.value = 0.95;
    }
  }, [opacity, reducedMotion, scale, visible]);

  const cardAnimStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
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
        <Animated.View style={[styles.card, shadows.floating, cardAnimStyle]}>
          <BlurView
            intensity={46}
            tint="dark"
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.inner}>
            {(title || subtitle) && (
              <View style={styles.header}>
                <View style={styles.titleCol}>
                  {title ? <Text style={styles.title}>{title}</Text> : null}
                  {subtitle ? (
                    <Text style={styles.subtitle}>{subtitle}</Text>
                  ) : null}
                </View>
                <GlassIconButton
                  icon={<X size={17} color={colors.white} />}
                  onPress={onClose}
                  size={34}
                  accessibilityLabel="Close dialog"
                />
              </View>
            )}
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
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: "rgba(18,18,18,0.84)",
    overflow: "hidden",
  },
  inner: {
    padding: 22,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  titleCol: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    ...typography.sectionTitle,
  },
  subtitle: {
    ...typography.secondary,
    marginTop: 4,
  },
});
