import {
  GlassBackground,
  GlassButton,
  GlassCard,
  GlassHeader,
  GlassInput,
  GlassModal,
} from "@/components/ui";
import { useAuth } from "@/features/auth/AuthProvider";
import {
  changePassword,
  hasEmailPasswordProvider,
} from "@/features/auth/authService";
import { validateChangePasswordForm } from "@/features/auth/passwordValidation";
import { colors, radius, spacing, typography } from "@/theme";
import { useRouter } from "expo-router";
import { CheckCircle2, Eye, EyeOff, Lock, ShieldAlert } from "lucide-react-native";
import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ChangePasswordScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successVisible, setSuccessVisible] = useState(false);

  const submitLockRef = useRef(false);

  const supportsPassword = hasEmailPasswordProvider(user);

  const validation = validateChangePasswordForm({
    currentPassword,
    newPassword,
    confirmNewPassword,
  });

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const goBackToProfile = () => {
    router.navigate("/(tabs)/profile");
  };

  const handleSubmit = async () => {
    if (submitLockRef.current || submitting) return;

    setSubmitted(true);
    setServerError(null);

    if (!validation.valid) {
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);

    try {
      const result = await changePassword(currentPassword, newPassword);

      if (result.ok) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
        setSubmitted(false);
        setSuccessVisible(true);
      } else {
        setServerError(result.message);
      }
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <GlassBackground>
      <GlassHeader
        title="Change Password"
        subtitle="Keep your account secure."
        showBack
        onBackPress={goBackToProfile}
        compact
        scrollY={scrollY}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <Animated.ScrollView
          onScroll={onScroll}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: spacing.tabBarClearance + insets.bottom },
          ]}
        >
          {!supportsPassword ? (
            <GlassCard intensity="default" padding={22} animateOnMount>
              <View style={styles.infoHeader}>
                <ShieldAlert size={22} color={colors.white} strokeWidth={1.8} />
                <Text style={styles.infoTitle}>Password Managed Externally</Text>
              </View>
              <Text style={styles.infoBody}>
                Your account uses a social sign-in provider rather than an email
                and password, so password changes are not available here.
              </Text>
              <GlassButton
                title="Back to Profile"
                onPress={goBackToProfile}
                variant="glass"
                style={styles.backAction}
              />
            </GlassCard>
          ) : (
            <GlassCard intensity="default" padding={20} animateOnMount>
              <View style={styles.form}>
                <GlassInput
                  label="Current Password"
                  value={currentPassword}
                  onChangeText={(text) => {
                    setCurrentPassword(text);
                    if (serverError) setServerError(null);
                  }}
                  placeholder="Enter your current password"
                  secureTextEntry={!showCurrent}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="current-password"
                  textContentType="password"
                  accessibilityLabel="Current Password"
                  errorMessage={
                    submitted ? validation.errors.currentPassword : null
                  }
                  leftIcon={<Lock size={18} color={colors.textSecondary} />}
                  rightElement={
                    <Pressable
                      onPress={() => setShowCurrent((prev) => !prev)}
                      hitSlop={10}
                      accessibilityRole="button"
                      accessibilityLabel={
                        showCurrent
                          ? "Hide current password"
                          : "Show current password"
                      }
                    >
                      {showCurrent ? (
                        <EyeOff size={18} color={colors.textSecondary} />
                      ) : (
                        <Eye size={18} color={colors.textSecondary} />
                      )}
                    </Pressable>
                  }
                />

                <GlassInput
                  label="New Password"
                  value={newPassword}
                  onChangeText={(text) => {
                    setNewPassword(text);
                    if (serverError) setServerError(null);
                  }}
                  placeholder="At least 6 characters"
                  secureTextEntry={!showNew}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  accessibilityLabel="New Password"
                  errorMessage={
                    submitted ? validation.errors.newPassword : null
                  }
                  leftIcon={<Lock size={18} color={colors.textSecondary} />}
                  rightElement={
                    <Pressable
                      onPress={() => setShowNew((prev) => !prev)}
                      hitSlop={10}
                      accessibilityRole="button"
                      accessibilityLabel={
                        showNew ? "Hide new password" : "Show new password"
                      }
                    >
                      {showNew ? (
                        <EyeOff size={18} color={colors.textSecondary} />
                      ) : (
                        <Eye size={18} color={colors.textSecondary} />
                      )}
                    </Pressable>
                  }
                />

                <GlassInput
                  label="Confirm New Password"
                  value={confirmNewPassword}
                  onChangeText={(text) => {
                    setConfirmNewPassword(text);
                    if (serverError) setServerError(null);
                  }}
                  placeholder="Re-enter your new password"
                  secureTextEntry={!showConfirm}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  accessibilityLabel="Confirm New Password"
                  errorMessage={
                    submitted
                      ? validation.errors.confirmNewPassword
                      : confirmNewPassword.length > 0 &&
                        confirmNewPassword !== newPassword
                      ? "New password and confirmation do not match."
                      : null
                  }
                  leftIcon={<Lock size={18} color={colors.textSecondary} />}
                  rightElement={
                    <Pressable
                      onPress={() => setShowConfirm((prev) => !prev)}
                      hitSlop={10}
                      accessibilityRole="button"
                      accessibilityLabel={
                        showConfirm
                          ? "Hide confirm new password"
                          : "Show confirm new password"
                      }
                    >
                      {showConfirm ? (
                        <EyeOff size={18} color={colors.textSecondary} />
                      ) : (
                        <Eye size={18} color={colors.textSecondary} />
                      )}
                    </Pressable>
                  }
                />

                {serverError ? (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorText}>{serverError}</Text>
                  </View>
                ) : null}

                <GlassButton
                  title="Update Password"
                  onPress={handleSubmit}
                  disabled={submitting}
                  loading={submitting}
                  variant="primary"
                  style={styles.submitBtn}
                />
              </View>
            </GlassCard>
          )}
        </Animated.ScrollView>
      </KeyboardAvoidingView>

      <GlassModal
        visible={successVisible}
        onClose={() => {
          setSuccessVisible(false);
          goBackToProfile();
        }}
        title="Password Updated"
        subtitle="Your password has been updated securely."
      >
        <View style={styles.successRow}>
          <CheckCircle2 size={20} color={colors.white} strokeWidth={1.8} />
          <Text style={styles.successText}>
            Use your new password the next time you sign in.
          </Text>
        </View>
        <GlassButton
          title="Done"
          onPress={() => {
            setSuccessVisible(false);
            goBackToProfile();
          }}
          variant="primary"
          style={styles.doneBtn}
        />
      </GlassModal>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingTop: 18,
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
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  infoTitle: {
    ...typography.cardTitle,
  },
  infoBody: {
    ...typography.secondary,
    marginBottom: 18,
  },
  backAction: {
    width: "100%",
  },
  successRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 18,
  },
  successText: {
    ...typography.secondary,
    flex: 1,
  },
  doneBtn: {
    width: "100%",
  },
});

