import { CinematicBackground } from "@/components/layout/CinematicBackground";
import { SplashScreen as MoodMateSplashScreen } from "@/components/layout/SplashScreen";
import { AuthProvider, useAuth } from "@/features/auth/AuthProvider";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef } from "react";
import "../global.css";

SplashScreen.preventAutoHideAsync().catch(() => {});

function AppNavigator({ onReady }: { onReady: () => void }) {
  const { initializing } = useAuth();

  if (initializing) {
    return <MoodMateSplashScreen onReady={onReady} />;
  }

  return (
    <CinematicBackground onReady={onReady}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "transparent" },
          animation: "fade",
        }}
      />
    </CinematicBackground>
  );
}

export default function RootLayout() {
  const hiddenRef = useRef(false);

  const hideSplash = useCallback(() => {
    if (hiddenRef.current) return;
    hiddenRef.current = true;
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(hideSplash, 600);
    return () => clearTimeout(timer);
  }, [hideSplash]);

  return (
    <AuthProvider>
      <StatusBar style="light" />
      <AppNavigator onReady={hideSplash} />
    </AuthProvider>
  );
}
