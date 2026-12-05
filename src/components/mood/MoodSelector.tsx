import MoodCarousel from "@/components/mood/MoodCarousel";
import { Mood, MoodId } from "@/features/mood/moodTypes";
import { useCallback, useState } from "react";
import { Text, View } from "react-native";

type MoodSelectorProps = {
    /** Controlled usage — pass these to lift state up */
    selectedMoods?: MoodId[];
    onChangeSelectedMoods?: (moods: MoodId[]) => void;
};

export default function MoodSelector({
    selectedMoods,
    onChangeSelectedMoods,
}: MoodSelectorProps) {
    // Internal state used only when uncontrolled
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
        <View className="gap-3">
            <Text className="text-2xl font-bold text-text-main">
                How do you feel today?
            </Text>
            <Text className="text-sm text-text-muted">
                Tap one or more emojis that describe your mood best.
            </Text>

            <MoodCarousel
                selectedMoods={activeMoods}
                onToggleMood={toggleMood}
            />
        </View>
    );
}