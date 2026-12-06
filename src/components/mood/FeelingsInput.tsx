import { FEELINGS_MAX_LENGTH, getFeelingsErrorMessage, validateFeelings } from "@/features/mood/feelingsValidation";
import { Text, TextInput, View } from "react-native";

type FeelingsInputProps = {
    value: string;
    onChangeText: (text: string)=>void;
    showError?:boolean
}

export default function FeelingsInput({
  value,
  onChangeText,
  showError = false,
}: FeelingsInputProps) {
  const validation = validateFeelings(value);
  const errorMessage = showError ? getFeelingsErrorMessage(validation) : null;

  const remaining = FEELINGS_MAX_LENGTH - value.length;
  const isNearLimit = remaining <= 30;
  const isOverLimit = remaining < 0;

  return (
    <View className="gap-3">
      <View>
        <Text className="text-2xl font-bold text-text-main">
          Tell us more
        </Text>
        <Text className="mt-1 text-sm text-text-muted">
          Describe how you're feeling in your own words. We'll use this to
          find movies that match.
        </Text>
      </View>

      <View>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="e.g. I miss my old memories and feel lonely. I want something uplifting."
          placeholderTextColor="#9A8E86"
          multiline
          textAlignVertical="top"
          maxLength={FEELINGS_MAX_LENGTH}
          accessibilityLabel="How you are feeling"
          accessibilityHint="Describe your feelings in a few sentences"
          className={`min-h-[120px] rounded-lg border bg-surface px-4 py-3 text-base text-text-main ${
            errorMessage ? "border-danger" : "border-border"
          }`}
        />

        <View className="mt-1 flex-row justify-between">
          {errorMessage ? (
            <Text className="text-xs text-danger">{errorMessage}</Text>
          ) : (
            <View />
          )}
          <Text
            className={`text-xs ${
              isOverLimit
                ? "text-danger"
                : isNearLimit
                ? "text-primary"
                : "text-text-muted"
            }`}
          >
            {value.length}/{FEELINGS_MAX_LENGTH}
          </Text>
        </View>
      </View>
    </View>
  );
}