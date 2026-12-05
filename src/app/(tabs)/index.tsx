import MoodSelector from "@/components/mood/MoodSelector";
import { MoodId } from "@/features/mood/moodTypes";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";

export default function HomeScreen() {
  const [selectedMoods, setSelectedMoods] = useState<MoodId[]>([]);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-6 py-8 gap-6"
    >
      <View>
        <Text className="text-3xl font-bold text-text-main">
          Hi there 👋
        </Text>
        <Text className="mt-1 text-base text-text-muted">
          Let's find the perfect watch for your mood.
        </Text>
      </View>

      <MoodSelector
        selectedMoods={selectedMoods}
        onChangeSelectedMoods={setSelectedMoods}
      />

      {/* Feelings input will be added here in Module 03 */}
    </ScrollView>
  );
}