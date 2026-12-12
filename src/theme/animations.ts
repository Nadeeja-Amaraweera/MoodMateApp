import { Easing } from "react-native-reanimated";

export const animationDurations = {
  fast: 140,
  normal: 260,
  entrance: 340,
  slow: 440,
} as const;

export const animationEasing = {
  standard: Easing.bezier(0.22, 1, 0.36, 1),
  gentle: Easing.out(Easing.cubic),
} as const;

export const pressScale = {
  button: 0.97,
  card: 0.98,
  icon: 0.92,
} as const;

