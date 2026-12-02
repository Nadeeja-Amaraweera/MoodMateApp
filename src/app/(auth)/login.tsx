import { useAuthActions } from "@/features/auth/useAuth";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";

export default function LoginScreen(){
    const router = useRouter();
    const {signIn , clearError, loading , error} = useAuthActions();
    const [email, setEmail]= useState("");
    const [password , setPassword] = useState("");

    const canSubmit = email.trim().length > 0 && password.length > 0 && !loading;

    async function onSubmit() {
        if (!canSubmit) return;
        const ok = await signIn(email,password);
        if (ok) router.replace("/(tabs)")
    }

    async function goSignUpForm() {
        router.replace("/(auth)/signup")
    }
return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background"
    >
      <View className="flex-1 justify-center px-6">
        <Text className="text-3xl font-bold text-text-main">Welcome back</Text>
        <Text className="mt-2 text-base text-text-muted">
          Log in to pick a mood and get matched.
        </Text>

        <View className="mt-8 gap-4">
          <View>
            <Text className="mb-1 text-sm font-semibold text-text-main">Email</Text>
            <TextInput
              value={email}
              onChangeText={(t) => { setEmail(t); if (error) clearError(); }}
              placeholder="you@example.com"
              placeholderTextColor="#9A8E86"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              accessibilityLabel="Email"
              className="rounded-lg border border-border bg-surface px-4 py-3 text-base text-text-main"
            />
          </View>

          <View>
            <Text className="mb-1 text-sm font-semibold text-text-main">Password</Text>
            <TextInput
              value={password}
              onChangeText={(t) => { setPassword(t); if (error) clearError(); }}
              placeholder="Your password"
              placeholderTextColor="#9A8E86"
              secureTextEntry
              autoComplete="password"
              textContentType="password"
              accessibilityLabel="Password"
              className="rounded-lg border border-border bg-surface px-4 py-3 text-base text-text-main"
            />
          </View>

          {error ? (
            <View className="rounded-lg bg-primary-soft px-4 py-3">
              <Text className="text-sm text-danger">{error}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={onSubmit}
            disabled={!canSubmit}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSubmit, busy: loading }}
            className={`mt-2 items-center rounded-full py-4 ${
              canSubmit ? "bg-primary" : "bg-primary opacity-50"
            }`}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="font-semibold text-text-inverse">Log in</Text>
            )}
          </Pressable>

          <View className="mt-4 flex-row justify-center">
            <Text className="text-sm text-text-muted">No account? </Text>
              <Pressable onPress={goSignUpForm}>
                <Text className="text-sm font-semibold text-primary">Sign up</Text>
              </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}