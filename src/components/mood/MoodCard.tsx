import { Mood } from "@/features/mood/moodTypes";
import { Pressable, Text } from "react-native";


type MoodCardProps = {
    mood: Mood;
    selected: boolean;
    onPress: (mood: Mood) => void;
}

export default function MoodCard({ mood, selected, onPress }: MoodCardProps) {
    return (
        <Pressable
            onPress={() => onPress(mood)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`${mood.label}${selected ? ", selected" : ""}`}
            className={`mr-3 w-24 items-center rounded-2xl border px-3 py-4 ${selected ? mood.selectedClassName : mood.unselectedClassName
                }`}
        >
            <Text className="text-3xl">{mood.emoji}</Text>
            <Text
                className={`mt-2 text-sm font-semibold ${selected ? "text-text-main" : "text-text-muted"
                    }`}>
                {mood.label}
            </Text>

        </Pressable>
    );
}