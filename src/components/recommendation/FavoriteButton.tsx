import { GlassIconButton } from "@/components/ui";
import { colors } from "@/theme";
import { Heart } from "lucide-react-native";

type FavouriteButtonProps = {
  isFav: boolean;
  toggling: boolean;
  onPress: () => void;
  size?: "sm" | "lg";
};

export default function FavouriteButton({
  isFav,
  toggling,
  onPress,
  size = "sm",
}: FavouriteButtonProps) {
  const buttonSize = size === "lg" ? 48 : 38;
  const iconSize = size === "lg" ? 21 : 17;

  return (
    <GlassIconButton
      onPress={onPress}
      disabled={toggling}
      selected={isFav}
      size={buttonSize}
      accessibilityLabel={isFav ? "Remove from favorites" : "Add to favorites"}
      icon={
        <Heart
          size={iconSize}
          color={colors.white}
          fill={isFav ? colors.white : "transparent"}
          strokeWidth={1.9}
        />
      }
    />
  );
}
