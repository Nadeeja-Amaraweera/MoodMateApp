import { useAuthActions } from "@/features/auth/useAuth";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";

export default function SignupScreen() {

  const router = useRouter();
  const { signUp, loading, error, clearError } = useAuthActions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [conPassword, setConPassword] = useState("");

  const canSubmit = email.trim().length > 0 && password.length > 0 && !loading && conPassword.length > 0 && password == conPassword;

  async function onSubmit() {
    if (!canSubmit) return;
    const ok = await signUp(email, password);
    if (ok) router.replace("/(tabs)");
  }

  async function goToLoginForm() {
    router.replace("/(auth)/login")
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="flex-grow justify-center px-6 py-10"
      >
        <Text className="text-3xl font-bold text-text-main">Create your account</Text>
        <Text className="mt-2 text-base text-text-muted">
          Sign up to start tracking your mood and find your support.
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
              placeholder="Create a password"
              placeholderTextColor="#9A8E86"
              secureTextEntry
              autoComplete="new-password"
              textContentType="newPassword"
              accessibilityLabel="Password"
              className="rounded-lg border border-border bg-surface px-4 py-3 text-base text-text-main"
            />
          </View>

          <View>
            <Text className="mb-1 text-sm font-semibold text-text-main">Confirm password</Text>
            <TextInput
              value={conPassword}
              onChangeText={(t) => { setConPassword(t); if (error) clearError(); }}
              placeholder="Re-enter your password"
              placeholderTextColor="#9A8E86"
              secureTextEntry
              autoComplete="new-password"
              textContentType="newPassword"
              accessibilityLabel="Confirm password"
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
            className={`mt-2 items-center rounded-full py-4 ${canSubmit ? "bg-primary" : "bg-primary opacity-50"
              }`}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="font-semibold text-text-inverse">Create</Text>
            )}
          </Pressable>

          <View className="mt-4 flex-row justify-center">
            <Text className="text-sm text-text-muted">Already have an account? </Text>
            <Pressable onPress={goToLoginForm}>
              <Text className="text-sm font-semibold text-primary">Log in</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
