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

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { signIn, clearError, loading, error } = useAuthActions();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const canSubmit = email.trim().length > 0 && password.length > 0 && !loading;

  const headerOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const headerY = useSharedValue(reducedMotion ? 0 : 14);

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

  function goSignUpForm() {
    router.replace("/(auth)/signup");
  }

  return (
    <CinematicBackground overlayOpacity={0.72}>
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
              paddingTop: Math.max(insets.top + 36, 64),
              paddingBottom: Math.max(insets.bottom + 28, 36),
            },
          ]}
        >
          <Animated.View style={[styles.heroBlock, headerAnimStyle]}>
            <View style={styles.brandBadge}>
              <Film size={22} color={colors.white} strokeWidth={1.8} />
            </View>
            <Text style={styles.heroTitle}>Mood Mate</Text>
            <Text style={styles.heroSubtitle}>
              Discover movies that match your mood.
            </Text>
          </Animated.View>

          <GlassCard
            intensity="default"
            padding={22}
            animateOnMount
            entranceDelay={80}
            style={styles.card}
          >
            <Text style={styles.cardHeading}>Welcome back</Text>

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
  heroBlock: {
    alignItems: "center",
    marginBottom: 34,
  },
  brandBadge: {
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
  heroTitle: {
    fontSize: 42,
    fontWeight: "800",
    lineHeight: 48,
    letterSpacing: 1.4,
    color: colors.white,
    textAlign: "center",
  },
  heroSubtitle: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
    textAlign: "center",
    maxWidth: 280,
  },
  card: {
    width: "100%",
  },
  cardHeading: {
    ...typography.sectionTitle,
    marginBottom: 18,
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
    marginTop: 6,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 26,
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
