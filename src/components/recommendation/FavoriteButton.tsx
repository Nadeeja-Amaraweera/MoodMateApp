import { Pressable, Text } from "react-native";

type FavouriteButtonProps = {
    isFav: boolean;
    toggling: boolean;
    onPress: () => void;
    size: "sm" | "lg";
}

export default function FavouriteButton(
    {
        isFav,
        toggling,
        onPress,
        size = "sm"
    }: FavouriteButtonProps) {

    const dim = size === "lg" ? "h-14 w-14" : "h-9 w-9";

    return (
        <Pressable
            onPress={onPress}
            disabled={toggling}
            accessibilityRole="button"
            accessibilityLabel={isFav ? "Remove from favorites" : "Add to favorites"}
            accessibilityState={{ selected: isFav, busy: toggling }}
            className={`${dim} items-center justify-center rounded-full ${isFav ? "bg-primary" : "bg-surface border border-border"
                }`}
        >
            <Text className={`${size === "lg" ? "text-2xl" : "text-base"} ${isFav ? "text-text-inverse" : "text-text-muted"}`}>
                {isFav ? "♥" : "♡"}
            </Text>
        </Pressable>
    )

}