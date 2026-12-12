import { MOODS } from "@/features/mood/moodData";
import { Mood, MoodId } from "@/features/mood/moodTypes";
import { ScrollView, StyleSheet, View } from "react-native";
import MoodCard from "./MoodCard";

type MoodCarouselProps = {
  selectedMoods: MoodId[];
  onToggleMood: (mood: Mood) => void;
};

export default function MoodCarousel({
  selectedMoods,
  onToggleMood,
}: MoodCarouselProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.row}>
        {MOODS.map((mood) => (
          <MoodCard
            key={mood.id}
            mood={mood}
            selected={selectedMoods.includes(mood.id)}
            onPress={onToggleMood}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingVertical: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
});
