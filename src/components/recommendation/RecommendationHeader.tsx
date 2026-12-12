import { GlassCard, GlassChip } from "@/components/ui";
import { MoodAnalysis } from "@/features/recommendation/recommendationTypes";
import { colors, typography } from "@/theme";
import { Sparkles } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";

type RecommendationHeaderProps = {
  analysis: MoodAnalysis;
};

export default function RecommendationHeader({
  analysis,
}: RecommendationHeaderProps) {
  return (
    <GlassCard
      intensity="strong"
      padding={18}
      animateOnMount
      style={styles.card}
    >
      <View style={styles.toneRow}>
        <Sparkles size={15} color={colors.white} strokeWidth={1.8} />
        <Text style={styles.toneText}>{analysis.emotionalTone}</Text>
      </View>

      <View style={styles.genreRow}>
        {analysis.genres.map((genre) => (
          <GlassChip key={genre} label={genre} selected />
        ))}
      </View>

      <Text style={styles.reason}>{analysis.reason}</Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 18,
  },
  toneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  toneText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.white,
    letterSpacing: 0.2,
  },
  genreRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  reason: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 12,
  },
});
