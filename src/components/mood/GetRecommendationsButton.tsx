import { ActivityIndicator, Pressable, Text } from "react-native";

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
  const canPress = !disabled && !loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={!canPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: !canPress, busy: loading }}
      accessibilityLabel="Get recommendations"
      className={`items-center rounded-full py-4 ${
        canPress ? "bg-primary" : "bg-primary opacity-50"
      }`}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text className="font-semibold text-text-inverse">
          Get Recommendations
        </Text>
      )}
    </Pressable>
  );
}