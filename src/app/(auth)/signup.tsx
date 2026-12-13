import { CinematicBackground } from "@/components/layout/CinematicBackground";
import {
  GlassButton,
  GlassCard,
  GlassInput,
} from "@/components/ui";
import { useAuthActions } from "@/features/auth/useAuth";
import {
  animationDurations,
  animationEasing,
  colors,
  radius,
  typography,
} from "@/theme";
import { useRouter } from "expo-router";
import { Eye, EyeOff, Film, Lock, Mail } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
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

export default function SignupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { signUp, loading, error, clearError } = useAuthActions();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [conPassword, setConPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConPassword, setShowConPassword] = useState(false);

  const passwordsMismatch =
    conPassword.length > 0 && password !== conPassword;

  const canSubmit =
    email.trim().length > 0 &&
    password.length > 0 &&
    !loading &&
    conPassword.length > 0 &&
    password === conPassword;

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
    const ok = await signUp(email, password);
    if (ok) router.replace("/(tabs)");
  }

  function goToLoginForm() {
    router.replace("/(auth)/login");
  }

  return (
    <CinematicBackground overlayOpacity={0.74}>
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
              paddingTop: Math.max(insets.top + 28, 52),
              paddingBottom: Math.max(insets.bottom + 24, 32),
            },
          ]}
        >
          <Animated.View style={[styles.brandBlock, headerAnimStyle]}>
            <View style={styles.brandIcon}>
              <Film size={22} color={colors.white} strokeWidth={1.8} />
            </View>
            <Text style={styles.brandName}>Mood Mate</Text>
            <Text style={styles.title}>Create your account</Text>
            <Text style={styles.subtitle}>
              Sign up to track your moods and discover films that fit.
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
                placeholder="Create a password"
                secureTextEntry={!showPassword}
                autoComplete="new-password"
                textContentType="newPassword"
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

              <GlassInput
                label="Confirm password"
                value={conPassword}
                onChangeText={(t) => {
                  setConPassword(t);
                  if (error) clearError();
                }}
                placeholder="Re-enter your password"
                secureTextEntry={!showConPassword}
                autoComplete="new-password"
                textContentType="newPassword"
                accessibilityLabel="Confirm password"
                errorMessage={
                  passwordsMismatch ? "Passwords do not match." : null
                }
                leftIcon={<Lock size={18} color={colors.textSecondary} />}
                rightElement={
                  <Pressable
                    onPress={() => setShowConPassword((prev) => !prev)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={
                      showConPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConPassword ? (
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
                title="Create account"
                onPress={onSubmit}
                disabled={!canSubmit}
                loading={loading}
                variant="primary"
                style={styles.submitBtn}
              />
            </View>
          </GlassCard>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Pressable onPress={goToLoginForm} hitSlop={8} accessibilityRole="button">
              <Text style={styles.footerLink}>Log in</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </CinematicBackground>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
    maxWidth: 460,
    width: "100%",
    alignSelf: "center",
  },
  brandBlock: {
    marginBottom: 24,
  },
  brandIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.accentIndigoSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  brandName: {
    fontSize: 14,
    fontWeight: "700",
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
    gap: 15,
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
