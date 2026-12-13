import { animationDurations, animationEasing, colors, radius, shadows } from "@/theme";
import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type TabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>["tabBar"]>
>[0];

type TabItemProps = {
  label: string;
  isFocused: boolean;
  onPress: () => void;
  onLongPress: () => void;
  renderIcon: (props: {
    color: string;
    size: number;
    focused: boolean;
  }) => React.ReactNode;
  accessibilityLabel?: string;
};

function TabItem({
  label,
  isFocused,
  onPress,
  onLongPress,
  renderIcon,
  accessibilityLabel,
}: TabItemProps) {
  const reducedMotion = useReducedMotion();
  const activeProgress = useSharedValue(isFocused ? 1 : 0);

  useEffect(() => {
    activeProgress.value = withTiming(isFocused ? 1 : 0, {
      duration: reducedMotion ? 0 : animationDurations.normal,
      easing: animationEasing.standard,
    });
  }, [activeProgress, isFocused, reducedMotion]);

  const pillAnimStyle = useAnimatedStyle(() => ({
    opacity: activeProgress.value,
    transform: [{ scale: 0.92 + activeProgress.value * 0.08 }],
  }));

  const iconColor = isFocused ? colors.white : colors.textMuted;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={accessibilityLabel ?? label}
      style={styles.tabPressable}
    >
      <Animated.View
        pointerEvents="none"
        style={[styles.activePill, pillAnimStyle]}
      />
      <View pointerEvents="none" style={styles.tabContent}>
        {renderIcon({ color: iconColor, size: 20, focused: isFocused })}
        <Text
          numberOfLines={1}
          style={[
            styles.tabLabel,
            isFocused ? styles.tabLabelActive : styles.tabLabelInactive,
          ]}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

export function GlassTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: TabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 12);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.container, { bottom: bottomOffset }]}
    >
      <View style={[styles.capsule, shadows.floating]}>
        <BlurView
          pointerEvents="none"
          intensity={48}
          tint="dark"
          style={StyleSheet.absoluteFill}
        />
        <View pointerEvents="none" style={styles.overlay} />

        <View style={styles.row}>
          {state.routes
            .filter((route) => {
              const opts = descriptors[route.key]?.options as Record<
                string,
                unknown
              >;
              if (!opts) return true;
              if (opts.hidden === true || opts.href === null) return false;
              if (route.name === "change-password") return false;
              return true;
            })
            .map((route) => {
              const index = state.routes.findIndex((r) => r.key === route.key);
              const { options } = descriptors[route.key];
              const isFocused = state.index === index;

            const label =
              typeof options.tabBarLabel === "string"
                ? options.tabBarLabel
                : options.title ?? route.name;

            const onPress = () => {
              const event = emitter.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigateToTab(route.key);
              }
            };

            const onLongPress = () => {
              emitter.emit({
                type: "tabLongPress",
                target: route.key,
              });
            };

            const renderIcon = ({
              color,
              size,
              focused,
            }: {
              color: string;
              size: number;
              focused: boolean;
            }) =>
              options.tabBarIcon
                ? options.tabBarIcon({ color, size, focused })
                : null;

            return (
              <TabItem
                key={route.key}
                label={label}
                isFocused={isFocused}
                onPress={onPress}
                onLongPress={onLongPress}
                renderIcon={renderIcon}
                accessibilityLabel={options.tabBarAccessibilityLabel}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 20,
    right: 20,
    alignItems: "center",
    zIndex: 50,
    elevation: 20,
  },
  capsule: {
    width: "100%",
    maxWidth: 420,
    height: 66,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    overflow: "hidden",
    backgroundColor: "rgba(12,12,12,0.78)",
  },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  row: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  tabPressable: {
    flex: 1,
    height: 54,
    borderRadius: radius.pill,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  activePill: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.11)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
  },
  tabContent: {
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  tabLabel: {
    fontSize: 11,
    letterSpacing: 0.1,
  },
  tabLabelActive: {
    color: colors.white,
    fontWeight: "600",
  },
  tabLabelInactive: {
    color: colors.textMuted,
    fontWeight: "500",
  },
});
