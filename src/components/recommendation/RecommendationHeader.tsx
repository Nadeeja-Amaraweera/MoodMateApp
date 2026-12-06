import { MoodAnalysis } from "@/features/recommendation/recommendationTypes";
import { Text, View } from "react-native";

type RecommendationHeaderProps = {
    analysis: MoodAnalysis
};


export default function RecommendationHeader({ analysis }: RecommendationHeaderProps) {
    return (
        <View className="mb-4 rounded-2xl border border-border bg-primary-soft p-4">
            <Text className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                {analysis.emotionalTone}
            </Text>

            <View className="mt-2 flex-row flex-wrap">
                {analysis.genres.map((genre) => (
                    <View
                        key={genre}
                        className="mr-2 mt-1 rounded-full bg-surface px-3 py-1"
                    >
                        <Text className="text-xs font-semibold text-text-main">{genre}</Text>
                    </View>
                ))}
            </View>

            <Text className="mt-3 text-sm text-text-main">{analysis.reason}</Text>
        </View>
    )
}