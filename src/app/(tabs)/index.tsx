import FeelingsInput from "@/components/mood/FeelingsInput";
import GetRecommendationsButton from "@/components/mood/GetRecommendationsButton";
import MoodSelector from "@/components/mood/MoodSelector";
import PosterGridCard from "@/components/recommendation/PosterGridCard";
import {
  GlassBackground,
  GlassButton,
  GlassCard,
  GlassHeader,
  GlassIconButton,
  GlassModal,
  GlassSkeleton,
} from "@/components/ui";
import { useAuth } from "@/features/auth/AuthProvider";
import { FavouriteMovie } from "@/features/favourites/favoritesTypes";
import { validateFeelings } from "@/features/mood/feelingsValidation";
import { MOODS } from "@/features/mood/moodData";
import { MoodId } from "@/features/mood/moodTypes";
import { analyzeMood } from "@/features/recommendation/analyzeMood";
import { mapGenresToIds } from "@/services/api/genreMapper";
import {
  discoverMoreMoviesByGenres,
  getNowPlatingMovies,
  TmdbMovie,
} from "@/services/api/tmdbService";
import { getFavourites } from "@/services/firebase/firestoreService";
import { colors, radius, spacing, typography } from "@/theme";
import { router, useFocusEffect } from "expo-router";
import { ChevronRight, UserRound } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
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
  const { user } = useAuth();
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

  const [recentMovies, setRecentMovies] = useState<TmdbMovie[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [recentError, setRecentError] = useState(false);
  const [favourites, setFavourites] = useState<FavouriteMovie[]>([]);

  const moodsValid = selectedMoods.length > 0;
  const feelingsValid = validateFeelings(feelings).valid;
  const canSubmit = moodsValid && feelingsValid;

  const displayName = user?.email ? user.email.split("@")[0] : null;
  const headerTitle = displayName ? `Hi, ${displayName}` : "MoodMate";

  const showGlassAlert = (title: string, message: string) => {
    setAlertState({ visible: true, title, message });
  };

  const loadRecent = useCallback(async () => {
    setLoadingRecent(true);
    setRecentError(false);
    try {
      const data = await getNowPlatingMovies();
      setRecentMovies(data.slice(0, 10));
    } catch {
      setRecentError(true);
    } finally {
      setLoadingRecent(false);
    }
  }, []);

  useEffect(() => {
    loadRecent();
  }, [loadRecent]);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      let cancelled = false;
      getFavourites(user.uid)
        .then((data) => {
          if (!cancelled) setFavourites(data);
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }, [user])
  );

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
            selectedMoods: JSON.stringify(moodLabels),
            feelings: feelings.trim(),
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
        title={headerTitle}
        subtitle="Discover something that matches your mood."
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

          {/* Recently Released / In Theatres */}
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recently Released</Text>
              <Pressable
                onPress={() => router.navigate("/(tabs)/explore")}
                hitSlop={8}
                style={styles.seeAllBtn}
                accessibilityRole="button"
              >
                <Text style={styles.seeAllText}>Explore</Text>
                <ChevronRight size={14} color={colors.textSecondary} />
              </Pressable>
            </View>

            {loadingRecent ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
              >
                <GlassSkeleton width={144} height={240} borderRadius={radius.lg} />
                <GlassSkeleton width={144} height={240} borderRadius={radius.lg} />
                <GlassSkeleton width={144} height={240} borderRadius={radius.lg} />
              </ScrollView>
            ) : recentError ? (
              <GlassCard intensity="subtle" padding={16}>
                <Text style={styles.emptyText}>
                  Couldn&apos;t load recent releases right now.
                </Text>
                <GlassButton
                  title="Retry"
                  onPress={loadRecent}
                  variant="glass"
                  style={styles.retryBtn}
                />
              </GlassCard>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
              >
                {recentMovies.map((movie, index) => (
                  <View key={movie.id} style={styles.horizontalItem}>
                    <PosterGridCard
                      id={movie.id}
                      title={movie.title}
                      posterPath={movie.poster_path}
                      releaseDate={movie.release_date}
                      voteAverage={movie.vote_average}
                      index={index}
                      onPress={() =>
                        router.push({
                          pathname: "/movie/[id]",
                          params: { id: String(movie.id) },
                        })
                      }
                    />
                  </View>
                ))}
              </ScrollView>
            )}
          </View>

          {/* Your Favourite Movies */}
          {favourites.length > 0 ? (
            <View style={styles.sectionBlock}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Your Favourite Movies</Text>
                <Pressable
                  onPress={() => router.navigate("/(tabs)/profile")}
                  hitSlop={8}
                  style={styles.seeAllBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.seeAllText}>View all</Text>
                  <ChevronRight size={14} color={colors.textSecondary} />
                </Pressable>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
              >
                {favourites.slice(0, 10).map((fav, index) => (
                  <View key={fav.movieId} style={styles.horizontalItem}>
                    <PosterGridCard
                      id={fav.movieId}
                      title={fav.title}
                      posterPath={fav.posterPath}
                      releaseDate={fav.releaseDate}
                      voteAverage={fav.voteAverage}
                      index={index}
                      onPress={() =>
                        router.push({
                          pathname: "/movie/[id]",
                          params: { id: String(fav.movieId) },
                        })
                      }
                    />
                  </View>
                ))}
              </ScrollView>
            </View>
          ) : null}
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
    marginTop: 2,
  },
  sectionBlock: {
    marginTop: 8,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    ...typography.sectionTitle,
  },
  seeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  seeAllText: {
    ...typography.secondary,
    fontWeight: "600",
  },
  horizontalList: {
    gap: 12,
    paddingRight: 4,
  },
  horizontalItem: {
    width: 146,
  },
  emptyText: {
    ...typography.secondary,
    textAlign: "center",
    marginBottom: 12,
  },
  retryBtn: {
    alignSelf: "center",
    minWidth: 120,
  },
});
