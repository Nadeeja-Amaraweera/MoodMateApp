import FeelingsInput from "@/components/mood/FeelingsInput";
import GetRecommendationsButton from "@/components/mood/GetRecommendationsButton";
import MoodSelector from "@/components/mood/MoodSelector";
import {
  GlassBackground,
  GlassButton,
  GlassCard,
  GlassHeader,
  GlassIconButton,
  GlassModal,
} from "@/components/ui";
import { validateFeelings } from "@/features/mood/feelingsValidation";
import { MOODS } from "@/features/mood/moodData";
import { MoodId } from "@/features/mood/moodTypes";
import { analyzeMood } from "@/features/recommendation/analyzeMood";
import { mapGenresToIds } from "@/services/api/genreMapper";
import { discoverMoreMoviesByGenres } from "@/services/api/tmdbService";
import { colors, spacing, typography } from "@/theme";
import { router } from "expo-router";
import { UserRound } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ModalAlertState = {
  visible: boolean;
  title: string;
  message: string;
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);

  const [selectedMoods, setSelectedMoods] = useState<MoodId[]>([]);
  const [feelings, setFeelings] = useState("");
  const [showError, setShowError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [alertState, setAlertState] = useState<ModalAlertState>({
    visible: false,
    title: "",
    message: "",
  });

  const moodsValid = selectedMoods.length > 0;
  const feelingsValid = validateFeelings(feelings).valid;
  const canSubmit = moodsValid && feelingsValid;

  const showGlassAlert = (title: string, message: string) => {
    setAlertState({ visible: true, title, message });
  };

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const onSubmit = useCallback(async () => {
    setShowError(true);
    if (!canSubmit) return;

    setSubmitting(true);

    try {
      const moodLabels = selectedMoods.map(
        (id) => MOODS.find((m) => m.id === id)?.label ?? id
      );

      const result = await analyzeMood({
        moods: moodLabels,
        feelings: feelings.trim(),
      });

      if (result.ok) {
        const genresId = mapGenresToIds(result.data.genres);

        if (genresId.length === 0) {
          showGlassAlert(
            "No genres matched",
            "Try describing your feelings differently."
          );
          return;
        }
        const movies = await discoverMoreMoviesByGenres(genresId);

        router.push({
          pathname: "/recommendation",
          params: {
            analysis: JSON.stringify(result.data),
            movies: JSON.stringify(movies),
          },
        });
      } else {
        switch (result.data.kind) {
          case "rate-limit":
            showGlassAlert(
              "Slow down",
              "Gemini needs a breather. Try again in a few seconds."
            );
            break;
          case "network":
            showGlassAlert(
              "Connection issue",
              "Check your internet and try again."
            );
            break;
          case "invalid-response":
            showGlassAlert(
              "Unexpected response",
              "We couldn't understand Gemini's reply. Please try again."
            );
            break;
          default:
            showGlassAlert("Something went wrong", "Please try again.");
        }
      }
    } catch (err: any) {
      showGlassAlert(
        "Something went wrong",
        err?.message ?? "Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }, [canSubmit, selectedMoods, feelings]);

  return (
    <GlassBackground>
      <GlassHeader
        title="MoodMate"
        subtitle="Let's find the perfect film for your mood."
        scrollY={scrollY}
        rightAction={
          <GlassIconButton
            icon={<UserRound size={18} color={colors.white} strokeWidth={1.9} />}
            onPress={() => router.navigate("/(tabs)/profile")}
            accessibilityLabel="Open profile"
            size={40}
          />
        }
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
          <GlassCard intensity="default" padding={18} animateOnMount>
            <MoodSelector
              selectedMoods={selectedMoods}
              onChangeSelectedMoods={setSelectedMoods}
            />
            {showError && !moodsValid ? (
              <Text style={styles.errorText}>
                Please select at least one mood.
              </Text>
            ) : null}
          </GlassCard>

          <GlassCard
            intensity="default"
            padding={18}
            animateOnMount
            entranceDelay={70}
          >
            <FeelingsInput
              value={feelings}
              onChangeText={setFeelings}
              showError={showError}
            />
          </GlassCard>

          <View style={styles.ctaWrap}>
            <GetRecommendationsButton
              disabled={!canSubmit}
              loading={submitting}
              onPress={onSubmit}
            />
          </View>
        </Animated.ScrollView>
      </KeyboardAvoidingView>

      <GlassModal
        visible={alertState.visible}
        onClose={() => setAlertState((prev) => ({ ...prev, visible: false }))}
        title={alertState.title}
        subtitle={alertState.message}
      >
        <GlassButton
          title="OK"
          onPress={() => setAlertState((prev) => ({ ...prev, visible: false }))}
          variant="primary"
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
    paddingTop: 16,
    gap: 16,
  },
  errorText: {
    ...typography.caption,
    color: colors.white,
    marginTop: 10,
  },
  ctaWrap: {
    marginTop: 4,
  },
});
