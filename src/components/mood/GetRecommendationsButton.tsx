import { GlassButton } from "@/components/ui";
import { colors } from "@/theme";
import { Sparkles } from "lucide-react-native";

type GetRecommendationsButtonProps = {
  disabled: boolean;
  loading: boolean;
  onPress: () => void;
};

export default function GetRecommendationsButton({
  disabled,
  loading,
  onPress,
}: GetRecommendationsButtonProps) {
  return (
    <GlassButton
      title="Get Recommendations"
      onPress={onPress}
      disabled={disabled}
      loading={loading}
      variant="primary"
      accessibilityLabel="Get recommendations"
      leftIcon={<Sparkles size={17} color={colors.textInverse} strokeWidth={2} />}
    />
  );
}
