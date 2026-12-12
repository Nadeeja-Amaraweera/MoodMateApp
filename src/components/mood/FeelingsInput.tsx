import { GlassInput } from "@/components/ui";
import {
  FEELINGS_MAX_LENGTH,
  getFeelingsErrorMessage,
  validateFeelings,
} from "@/features/mood/feelingsValidation";
import { colors, typography } from "@/theme";
import { StyleSheet, Text, View } from "react-native";

type FeelingsInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  showError?: boolean;
};

export default function FeelingsInput({
  value,
  onChangeText,
  showError = false,
}: FeelingsInputProps) {
  const validation = validateFeelings(value);
  const errorMessage = showError ? getFeelingsErrorMessage(validation) : null;

  const remaining = FEELINGS_MAX_LENGTH - value.length;
  const isNearLimit = remaining <= 30;

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.title}>Tell us more</Text>
        <Text style={styles.subtitle}>
          Describe what&apos;s on your mind so we can curate films that fit.
        </Text>
      </View>

      <View>
        <GlassInput
          value={value}
          onChangeText={onChangeText}
          placeholder="e.g. I've had a long week and want something calm, warm, and uplifting..."
          multiline
          maxLength={FEELINGS_MAX_LENGTH}
          accessibilityLabel="How you are feeling"
          accessibilityHint="Describe your feelings in a few sentences"
          errorMessage={errorMessage}
        />

        <View style={styles.metaRow}>
          <Text style={styles.helperText}>
            Minimum 10 characters for accurate mood analysis
          </Text>
          <Text
            style={[
              styles.counter,
              isNearLimit && styles.counterNearLimit,
            ]}
          >
            {value.length}/{FEELINGS_MAX_LENGTH}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  title: {
    ...typography.sectionTitle,
  },
  subtitle: {
    ...typography.secondary,
    marginTop: 4,
  },
  metaRow: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  helperText: {
    ...typography.caption,
    flex: 1,
  },
  counter: {
    ...typography.caption,
  },
  counterNearLimit: {
    color: colors.white,
  },
});
