import "../global.css";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#10111A" },
          headerTintColor: "#F5F3FA",
          headerTitleStyle: { fontWeight: "600" },
          contentStyle: { backgroundColor: "#10111A" },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="details" options={{ title: "Details" }} />
      </Stack>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}