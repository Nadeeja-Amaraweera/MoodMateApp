import { MOODS } from "@/features/mood/moodData";
import { Mood, MoodId } from "@/features/mood/moodTypes";
import { ScrollView, View } from "react-native";
import MoodCard from "./MoodCard";


type MoodCarouselProps = {
    selectedMoods: MoodId[];
    onToggleMood: (mood: Mood) => void;
}


export default function MoodCarousel({
    selectedMoods,
    onToggleMood
}: MoodCarouselProps) {
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="py-1"
        >
            <View className="flex-row">
                {MOODS.map((mood) => (
                    <MoodCard
                        key={mood.id}
                        mood={mood}
                        selected={selectedMoods.includes(mood.id)}
                        onPress={onToggleMood}
                    />
                ))
                }
            </View>
        </ScrollView>
    )
}