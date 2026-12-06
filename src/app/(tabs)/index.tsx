import FeelingsInput from "@/components/mood/FeelingsInput";
import MoodSelector from "@/components/mood/MoodSelector";
import GetRecommendationsButton from "@/components/recommendation/GetRecommendationsButton";
import { validateFeelings } from "@/features/mood/feelingsValidation";
import { MOODS } from "@/features/mood/moodData";
import { MoodId } from "@/features/mood/moodTypes";
import { analyzeMood } from "@/features/recommendation/analyzeMood";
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

      const moodLabels = selectedMoods.map(
        (id) => MOODS.find((m) => m.id === id)?.label ?? id
      );

      const result = await analyzeMood({
        moods: moodLabels,
        feelings: feelings.trim(),
      })

      if (result.ok) {
        Alert.alert(
          `🎬 ${result.data.emotionalTone}`,
          `Genres: ${result.data.genres.join(", ")}\n\n${result.data.reason}`
        );
      } else {
        switch (result.data.kind) {
          case "rate-limit":
            Alert.alert("Slow down", "Gemini needs a breather. Try again in a few seconds.");
            break;
          case "network":
            Alert.alert("Connection issue", "Check your internet and try again.");
            break;
          case "invalid-response":
            Alert.alert("Unexpected response", "We couldn't understand Gemini's reply. Please try again.");
            break;
          default:
            Alert.alert("Something went wrong", "Please try again.");
        }
      }

      // call submitting 
      console.log("Submit payload:", { moods: selectedMoods, feelings })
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

      {showError && !moodsValid && (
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