import { useAuth } from "@/features/auth/AuthProvider";
import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
  const {user, initializing} = useAuth();

  if (initializing) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={"#E88A5C"}/>
      </View>
    )
  }

  return <Redirect href={user ? "/(tabs)": "/(auth)/login"}/>;
}