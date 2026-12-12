import { Platform, ViewStyle } from "react-native";
import { colors } from "./colors";
import { radius } from "./spacing";

export type GlassIntensity = "subtle" | "default" | "strong";

export const glassTokens: Record<
  GlassIntensity,
  {
    backgroundColor: string;
    borderColor: string;
    blurIntensity: number;
  }
> = {
  subtle: {
    backgroundColor: colors.glassSubtle,
    borderColor: colors.glassBorderSubtle,
    blurIntensity: 18,
  },
  default: {
    backgroundColor: colors.glassBackground,
    borderColor: colors.glassBorder,
    blurIntensity: 28,
  },
  strong: {
    backgroundColor: colors.glassStrong,
    borderColor: colors.glassBorderSelected,
    blurIntensity: 42,
  },
};

export const shadows: Record<"card" | "floating" | "subtle", ViewStyle> = {
  subtle: Platform.select({
    ios: {
      shadowColor: colors.pureBlack,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 10,
    },
    android: { elevation: 3 },
    default: {},
  }) as ViewStyle,
  card: Platform.select({
    ios: {
      shadowColor: colors.pureBlack,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.45,
      shadowRadius: 20,
    },
    android: { elevation: 6 },
    default: {},
  }) as ViewStyle,
  floating: Platform.select({
    ios: {
      shadowColor: colors.pureBlack,
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: 0.65,
      shadowRadius: 28,
    },
    android: { elevation: 12 },
    default: {},
  }) as ViewStyle,
};

export const glassSurfaceStyle = (
  intensity: GlassIntensity = "default",
  cornerRadius: number = radius.lg
): ViewStyle => ({
  backgroundColor: glassTokens[intensity].backgroundColor,
  borderColor: glassTokens[intensity].borderColor,
  borderWidth: 1,
  borderRadius: cornerRadius,
  overflow: "hidden",
});

