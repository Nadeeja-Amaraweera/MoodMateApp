import { colors } from "@/theme";
import React, { ReactNode } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";

type GlassBackgroundProps = {
  children: ReactNode;
  style?: ViewStyle;
};

export function GlassBackground({ children, style }: GlassBackgroundProps) {
  return (
    <View style={[styles.container, style]}>
      {/* Subtle monochrome atmospheric highlights for glass depth */}
      <View pointerEvents="none" style={styles.topHighlight} />
      <View pointerEvents="none" style={styles.bottomHighlight} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
  topHighlight: {
    position: "absolute",
    top: -120,
    right: -90,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "rgba(255,255,255,0.035)",
  },
  bottomHighlight: {
    position: "absolute",
    bottom: -140,
    left: -100,
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: "rgba(255,255,255,0.025)",
  },
});

