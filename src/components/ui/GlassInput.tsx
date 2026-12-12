import { colors, radius, typography } from "@/theme";
import { BlurView } from "expo-blur";
import React, { ReactNode, useState } from "react";
import {
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";

type GlassInputProps = TextInputProps & {
  label?: string;
  errorMessage?: string | null;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
};

export function GlassInput({
  label,
  errorMessage,
  leftIcon,
  rightElement,
  containerStyle,
  multiline,
  style,
  onFocus,
  onBlur,
  ...rest
}: GlassInputProps) {
  const [focused, setFocused] = useState(false);

  const borderColor = errorMessage
    ? "rgba(255,255,255,0.45)"
    : focused
    ? colors.glassBorderSelected
    : colors.glassBorder;

  const backgroundColor = focused
    ? colors.glassStrong
    : colors.glassBackground;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.inputBox,
          multiline ? styles.multilineBox : styles.singleLineBox,
          { borderColor, backgroundColor },
        ]}
      >
        <BlurView
          intensity={24}
          tint="dark"
          style={StyleSheet.absoluteFill}
        />

        <View
          style={[
            styles.row,
            multiline && styles.multilineRow,
          ]}
        >
          {leftIcon ? <View style={styles.leftIcon}>{leftIcon}</View> : null}

          <TextInput
            {...rest}
            multiline={multiline}
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.white}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            style={[
              styles.input,
              multiline && styles.multilineInput,
              style,
            ]}
          />

          {rightElement ? (
            <View style={styles.rightElement}>{rightElement}</View>
          ) : null}
        </View>
      </View>

      {errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },
  label: {
    ...typography.label,
    marginBottom: 8,
  },
  inputBox: {
    borderWidth: 1,
    borderRadius: radius.md,
    overflow: "hidden",
  },
  singleLineBox: {
    minHeight: 52,
    justifyContent: "center",
  },
  multilineBox: {
    minHeight: 132,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },
  multilineRow: {
    alignItems: "flex-start",
    paddingVertical: 14,
  },
  leftIcon: {
    marginRight: 10,
  },
  rightElement: {
    marginLeft: 10,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 21,
    paddingVertical: 13,
  },
  multilineInput: {
    minHeight: 104,
    paddingVertical: 0,
    textAlignVertical: "top",
  },
  errorText: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: "500",
    color: colors.textSecondary,
  },
});
