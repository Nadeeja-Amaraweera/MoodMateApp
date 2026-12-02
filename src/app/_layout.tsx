import { AuthProvider } from "@/features/auth/AuthProvider";
import "../global.css";

import { Stack } from "expo-router";


export default function RootLayout() {
  return (
    <AuthProvider>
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
    </AuthProvider>
  );
}