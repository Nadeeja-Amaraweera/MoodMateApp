import { GlassTabBar } from "@/components/ui";
import { useAuth } from "@/features/auth/AuthProvider";
import { Redirect, Tabs } from "expo-router";
import { Compass, House, UserRound } from "lucide-react-native";

export default function TabsLayout() {
  const { user, initializing } = useAuth();

  if (!initializing && !user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      tabBar={(props) => <GlassTabBar {...props} />}
      detachInactiveScreens={false}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: "transparent" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <House color={color} size={size} strokeWidth={1.9} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
          tabBarIcon: ({ color, size }) => (
            <Compass color={color} size={size} strokeWidth={1.9} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <UserRound color={color} size={size} strokeWidth={1.9} />
          ),
        }}
      />
      <Tabs.Screen
        name="change-password"
        options={{
          title: "Change Password",
          href: null,
        }}
      />
    </Tabs>
  );
}
