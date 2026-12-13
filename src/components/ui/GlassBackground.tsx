import { CinematicBackground } from "@/components/layout/CinematicBackground";
import React, { ReactNode } from "react";
import { StyleProp, ViewStyle } from "react-native";

type GlassBackgroundProps = {
  children: ReactNode;
  overlayOpacity?: number;
  style?: StyleProp<ViewStyle>;
};

export function GlassBackground({
  children,
  overlayOpacity,
  style,
}: GlassBackgroundProps) {
  return (
    <CinematicBackground overlayOpacity={overlayOpacity} style={style}>
      {children}
    </CinematicBackground>
  );
}
