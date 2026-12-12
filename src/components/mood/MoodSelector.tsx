import MoodCarousel from "@/components/mood/MoodCarousel";
import { GlassChip } from "@/components/ui";
import { MOODS } from "@/features/mood/moodData";
import { Mood, MoodId } from "@/features/mood/moodTypes";
import { colors, typography } from "@/theme";
import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

type MoodSelectorProps = {
  selectedMoods?: MoodId[];
  onChangeSelectedMoods?: (moods: MoodId[]) => void;
};

export default function MoodSelector({
  selectedMoods,
  onChangeSelectedMoods,
}: MoodSelectorProps) {
  const [internalMoods, setInternalMoods] = useState<MoodId[]>([]);

  const isControlled = selectedMoods !== undefined;
  const activeMoods = isControlled ? selectedMoods : internalMoods;

  const toggleMood = useCallback(
    (mood: Mood) => {
      const next = activeMoods.includes(mood.id)
        ? activeMoods.filter((id) => id !== mood.id)
        : [...activeMoods, mood.id];

      if (isControlled) {
        onChangeSelectedMoods?.(next);
      } else {
        setInternalMoods(next);
      }
    },
    [activeMoods, isControlled, onChangeSelectedMoods]
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.titleCol}>
          <Text style={styles.title}>How do you feel today?</Text>
          <Text style={styles.subtitle}>
            Select one or more moods that describe your state.
          </Text>
        </View>
        {activeMoods.length > 0 ? (
          <GlassChip
            label={`${activeMoods.length} selected`}
            selected
          />
        ) : null}
      </View>

      <MoodCarousel selectedMoods={activeMoods} onToggleMood={toggleMood} />

      {activeMoods.length > 0 ? (
        <View style={styles.summaryRow}>
          {activeMoods.map((id) => {
            const label = MOODS.find((m) => m.id === id)?.label ?? id;
            return (
              <GlassChip
                key={id}
                label={label}
                selected
                onPress={() => {
                  const found = MOODS.find((m) => m.id === id);
                  if (found) toggleMood(found);
                }}
              />
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  titleCol: {
    flex: 1,
  },
  title: {
    ...typography.sectionTitle,
  },
  subtitle: {
    ...typography.secondary,
    marginTop: 4,
  },
  summaryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 2,
  },
});
