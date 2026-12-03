import { useAuthActions } from "@/features/auth/useAuth";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

export default function ProfileScreen() {

    const {signOut } = useAuthActions();
    const router = useRouter();

    async function signOutSubmit () {
      await signOut();
      router.replace("/(auth)/login");
    }

  return (
    <View className="flex-1 items-center justify-center gap-6 bg-background px-6">
      <Text className="text-2xl font-bold text-text-main">Your profile</Text>
      <Pressable
        onPress={signOutSubmit}
        accessibilityRole="button"
        className="items-center rounded-full bg-primary px-8 py-4"
      >
        <Text className="font-semibold text-text-inverse">Log out</Text>
      </Pressable>
    </View>
  );
}