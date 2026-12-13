import { colors } from "@/theme";
import { Image } from "expo-image";
import React, { ReactNode } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

export const CINEMATIC_BG_SOURCE = require("@/assets/cinematic-bg.webp");

type CinematicBackgroundProps = {
  children: ReactNode;
  overlayOpacity?: number;
  style?: StyleProp<ViewStyle>;
  onReady?: () => void;
};

export function CinematicBackground({
  children,
  overlayOpacity = 0.76,
  style,
  onReady,
}: CinematicBackgroundProps) {
  return (
    <View style={[styles.container, style]}>
      <Image
        source={CINEMATIC_BG_SOURCE}
        contentFit="cover"
        cachePolicy="memory-disk"
        priority="high"
        transition={0}
        onLoadEnd={onReady}
        onError={onReady}
        style={styles.image}
      />
      <View
        pointerEvents="none"
        style={[
          styles.overlay,
          { backgroundColor: `rgba(5, 5, 8, ${overlayOpacity})` },
        ]}
      />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    height: "100%",
    backgroundColor: colors.backgroundPrimary,
  },
  image: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  content: {
    flex: 1,
  },
});
