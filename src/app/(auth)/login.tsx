import {
  GlassBackground,
  GlassButton,
  GlassCard,
  GlassInput,
} from "@/components/ui";
import { useAuthActions } from "@/features/auth/useAuth";
import { signInWithGoogle } from '@/services/firebase/googleAuth';
import { animationDurations, animationEasing, colors, radius, typography } from "@/theme";
import { useRouter } from "expo-router";
import { Eye, EyeOff, Film, Lock, Mail } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { signIn, clearError, loading, error } = useAuthActions();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const canSubmit = email.trim().length > 0 && password.length > 0 && !loading;

  const headerOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const headerY = useSharedValue(reducedMotion ? 0 : 12);

  useEffect(() => {
    if (reducedMotion) return;
    headerOpacity.value = withTiming(1, {
      duration: animationDurations.entrance,
      easing: animationEasing.standard,
    });
    headerY.value = withTiming(0, {
      duration: animationDurations.entrance,
      easing: animationEasing.standard,
    });
  }, [headerOpacity, headerY, reducedMotion]);

  const headerAnimStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerY.value }],
  }));

  async function onSubmit() {
    if (!canSubmit) return;
    const ok = await signIn(email, password);
    if (ok) router.replace("/(tabs)");
  }

  async function onGoogleSignIn() {
    if (googleLoading) return;
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      router.replace("/(tabs)");
    } catch (e: any) {
      // User cancelled the Google popup — do not show an error
      if (e?.code === "SIGN_IN_CANCELLED" || e?.code === "-5") return;
      Alert.alert(
        "Google sign-in failed",
        e?.message ?? "Something went wrong. Please try again."
      );
    } finally {
      setGoogleLoading(false);
    }
  }

  function goSignUpForm() {
    router.replace("/(auth)/signup");
  }

  return (
    <GlassBackground>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Math.max(insets.top + 24, 48),
              paddingBottom: Math.max(insets.bottom + 24, 32),
            },
          ]}
        >
          <Animated.View style={[styles.brandBlock, headerAnimStyle]}>
            <View style={styles.brandIcon}>
              <Film size={22} color={colors.white} strokeWidth={1.8} />
            </View>
            <Text style={styles.brandName}>MoodMate</Text>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>
              Sign in to match your mood with cinema.
            </Text>
          </Animated.View>

          <GlassCard
            intensity="default"
            padding={22}
            animateOnMount
            entranceDelay={80}
            style={styles.card}
          >
            <View style={styles.form}>
              <GlassInput
                label="Email"
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  if (error) clearError();
                }}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                accessibilityLabel="Email"
                leftIcon={<Mail size={18} color={colors.textSecondary} />}
              />

              <GlassInput
                label="Password"
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  if (error) clearError();
                }}
                placeholder="Your password"
                secureTextEntry={!showPassword}
                autoComplete="password"
                textContentType="password"
                accessibilityLabel="Password"
                leftIcon={<Lock size={18} color={colors.textSecondary} />}
                rightElement={
                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} color={colors.textSecondary} />
                    ) : (
                      <Eye size={18} color={colors.textSecondary} />
                    )}
                  </Pressable>
                }
              />

              {error ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <GlassButton
                title="Log in"
                onPress={onSubmit}
                disabled={!canSubmit}
                loading={loading}
                variant="primary"
                style={styles.submitBtn}
              />

              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              <GlassButton
                title="Continue with Google"
                onPress={onGoogleSignIn}
                loading={googleLoading}
                disabled={googleLoading || loading}
                variant="glass"
                style={styles.submitBtn}
              />
            </View>
          </GlassCard>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Don&apos;t have an account? </Text>
            <Pressable onPress={goSignUpForm} hitSlop={8} accessibilityRole="button">
              <Text style={styles.footerLink}>Sign up</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    maxWidth: 460,
    width: "100%",
    alignSelf: "center",
  },
  brandBlock: {
    marginBottom: 26,
  },
  brandIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glassStrong,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  brandName: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 1.2,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  title: {
    ...typography.screenTitle,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 6,
  },
  card: {
    width: "100%",
  },
  form: {
    gap: 16,
  },
  errorBox: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.white,
  },
  submitBtn: {
    marginTop: 4,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.divider,
  },
  dividerText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
  },
  footerText: {
    ...typography.secondary,
  },
  footerLink: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.white,
  },
});
