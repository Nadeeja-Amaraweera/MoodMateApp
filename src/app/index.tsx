import { GlassBackground } from "@/components/ui";
import { useAuth } from "@/features/auth/AuthProvider";
import { colors } from "@/theme";
import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <GlassBackground>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={colors.white} size="small" />
        </View>
      </GlassBackground>
    );
  }

  return <Redirect href={user ? "/(tabs)" : "/(auth)/login"} />;
}
