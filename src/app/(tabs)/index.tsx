import FeelingsInput from "@/components/mood/FeelingsInput";
import MoodSelector from "@/components/mood/MoodSelector";
import GetRecommendationsButton from "@/components/recommendation/GetRecommendationsButton";
import { validateFeelings } from "@/features/mood/feelingsValidation";
import { MoodId } from "@/features/mood/moodTypes";
import { useCallback, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";

export default function HomeScreen() {
  const [selectedMoods, setSelectedMoods] = useState<MoodId[]>([]);
  const [feelings, setFeelings] = useState("");
  const [showError, setShowError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const moodsValid = selectedMoods.length > 0;
  const feelingsValid = validateFeelings(feelings).valid;
  const canSubmit = moodsValid && feelingsValid;

  const onSubmit = useCallback(async () => {
    setShowError(true)
    if (!canSubmit) return;

    setSubmitting(true)

    try {
      // call submitting 
      console.log("Submit payload:", { moods: selectedMoods, feelings })
      Alert.alert(
        "Ready to analyse",
        `Moods: ${selectedMoods.join(", ")}\nFeelings: "${feelings.trim()}"`
      );
    } finally {
      setSubmitting(false);
    }
  }, [canSubmit, setSelectedMoods, feelings]);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-6 py-8 gap-6"
      keyboardShouldPersistTaps="handled"
    >
      <View>
        <Text className="text-3xl font-bold text-text-main">
          Hi there
        </Text>
        <Text className="mt-1 text-base text-text-muted">
          Let's find the perfect watch for your mood.
        </Text>
      </View>

      <MoodSelector
        selectedMoods={selectedMoods}
        onChangeSelectedMoods={setSelectedMoods}
      />

      {showError && !moodsValid &&(
        <Text className="text-xs text-danger">
          Please select at least one mood.
        </Text>
      )}

      <FeelingsInput
      value={feelings}
      onChangeText={setFeelings}
      showError={showError}
      />

      <GetRecommendationsButton
      disabled={!canSubmit}
      loading={submitting}
      onPress={onSubmit}
      />

    </ScrollView>
  )
}