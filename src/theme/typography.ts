import { TextStyle } from "react-native";
import { colors } from "./colors";

export const typography: Record<
  "screenTitle" | "sectionTitle" | "cardTitle" | "body" | "secondary" | "caption" | "label",
  TextStyle
> = {
  screenTitle: {
    fontSize: 30,
    fontWeight: "700",
    lineHeight: 36,
    letterSpacing: -0.6,
    color: colors.textPrimary,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "600",
    lineHeight: 27,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "600",
    lineHeight: 22,
    letterSpacing: -0.15,
    color: colors.textPrimary,
  },
  body: {
    fontSize: 15,
    fontWeight: "400",
    lineHeight: 22,
    color: colors.textPrimary,
  },
  secondary: {
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 19,
    color: colors.textSecondary,
  },
  caption: {
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16,
    color: colors.textMuted,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
    color: colors.textSecondary,
  },
};

