import { GlassSelectionCard } from "@/components/ui";
import { Mood, MoodId } from "@/features/mood/moodTypes";
import { colors } from "@/theme";
import {
  AlertCircle,
  Clock,
  CloudRain,
  Coffee,
  Flame,
  Heart,
  HeartHandshake,
  Smile,
  Sunrise,
  User,
  Wind,
  Zap,
} from "lucide-react-native";
import React from "react";

type MoodCardProps = {
  mood: Mood;
  selected: boolean;
  onPress: (mood: Mood) => void;
};

function getMoodIcon(id: MoodId, selected: boolean) {
  const color = selected ? colors.white : colors.textSecondary;
  const props = { size: 20, color, strokeWidth: 1.8 };

  switch (id) {
    case "happy":
      return <Smile {...props} />;
    case "sad":
      return <CloudRain {...props} />;
    case "angry":
      return <Flame {...props} />;
    case "stressed":
      return <Wind {...props} />;
    case "relaxed":
      return <Coffee {...props} />;
    case "excited":
      return <Zap {...props} />;
    case "hopeful":
      return <Sunrise {...props} />;
    case "anxious":
      return <AlertCircle {...props} />;
    case "grateful":
      return <HeartHandshake {...props} />;
    case "lonely":
      return <User {...props} />;
    case "bored":
      return <Clock {...props} />;
    case "loved":
      return <Heart {...props} />;
    default:
      return <Smile {...props} />;
  }
}

export default function MoodCard({ mood, selected, onPress }: MoodCardProps) {
  return (
    <GlassSelectionCard
      label={mood.label}
      icon={getMoodIcon(mood.id, selected)}
      selected={selected}
      onPress={() => onPress(mood)}
      style={{ width: 98, marginRight: 10 }}
    />
  );
}
