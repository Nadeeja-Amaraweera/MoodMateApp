import FavouriteButton from "@/components/recommendation/FavoriteButton";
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
import { useAuthActions } from "@/features/auth/useAuth";
import { FavouriteMovie } from "@/features/favourites/favoritesTypes";
import { getPosterUrl } from "@/services/api/tmdbService";
import {
  getFavourites,
  removeFavourite,
} from "@/services/firebase/firestoreService";
import { colors, radius, spacing, typography } from "@/theme";
import { useFocusEffect, useRouter } from "expo-router";
import { Film, LogOut, Star, UserRound } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const { user } = useAuth();
  const { signOut } = useAuthActions();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);

  const [favorites, setFavorites] = useState<FavouriteMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getFavourites(user.uid);
      setFavorites(data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load favorites.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRemove = useCallback(
    async (movieId: number) => {
      if (!user) return;
      setFavorites((prev) => prev.filter((f) => f.movieId !== movieId));
      try {
        await removeFavourite(user.uid, movieId);
      } catch {
        load();
      }
    },
    [user, load]
  );

  async function signOutSubmit() {
    setLogoutModalVisible(false);
    await signOut();
    router.replace("/(auth)/login");
  }

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  if (!user) return null;

  const profileHeader = (
    <View style={styles.headerContent}>
      <GlassCard intensity="strong" padding={18} animateOnMount>
        <View style={styles.profileRow}>
          <View style={styles.avatarRing}>
            <UserRound size={24} color={colors.white} strokeWidth={1.8} />
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.accountLabel}>Signed in as</Text>
            <Text style={styles.emailText} numberOfLines={1}>
              {user.email}
            </Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countValue}>{favorites.length}</Text>
            <Text style={styles.countLabel}>Saved</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <GlassButton
          title="Log out"
          onPress={() => setLogoutModalVisible(true)}
          variant="glass"
          leftIcon={<LogOut size={16} color={colors.white} strokeWidth={1.9} />}
        />
      </GlassCard>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Favorites</Text>
        <Text style={styles.sectionSubtitle}>
          Movies you saved for later
        </Text>
      </View>
    </View>
  );

  return (
    <GlassBackground>
      <GlassHeader
        title="Profile"
        subtitle="Account & saved films"
        scrollY={scrollY}
        rightAction={
          <GlassIconButton
            icon={<LogOut size={18} color={colors.white} strokeWidth={1.9} />}
            onPress={() => setLogoutModalVisible(true)}
            accessibilityLabel="Log out"
            size={40}
          />
        }
      />

      {loading ? (
        <View style={styles.loadingWrap}>
          {profileHeader}
          <View style={styles.skeletonList}>
            <GlassSkeleton height={112} borderRadius={radius.lg} />
            <GlassSkeleton height={112} borderRadius={radius.lg} />
          </View>
        </View>
      ) : error ? (
        <View style={styles.flex}>
          {profileHeader}
          <View style={styles.centerBox}>
            <Text style={styles.emptyText}>{error}</Text>
            <GlassButton
              title="Retry"
              onPress={load}
              variant="glass"
              style={styles.retryBtn}
            />
          </View>
        </View>
      ) : (
        <Animated.FlatList
          style={styles.flex}
          data={favorites}
          keyExtractor={(item) => String(item.movieId)}
          ListHeaderComponent={profileHeader}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <GlassCard intensity="subtle" padding={24}>
                <Text style={styles.emptyTitle}>No favorites yet</Text>
                <Text style={styles.emptyText}>
                  Tap the heart icon on any movie to save it to your collection.
                </Text>
              </GlassCard>
            </View>
          }
          renderItem={({ item, index }) => {
            const poster = getPosterUrl(item.posterPath);
            return (
              <View style={styles.itemWrap}>
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: "/movie/[id]",
                      params: { id: String(item.movieId) },
                    })
                  }
                >
                  <GlassCard
                    intensity="default"
                    padding={12}
                    animateOnMount
                    entranceDelay={Math.min(index, 5) * 40}
                  >
                    <View style={styles.favRow}>
                      {poster ? (
                        <Image
                          source={{ uri: poster }}
                          style={styles.poster}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={[styles.poster, styles.posterFallback]}>
                          <Film size={18} color={colors.textMuted} />
                        </View>
                      )}

                      <View style={styles.favInfo}>
                        <Text style={styles.favTitle} numberOfLines={2}>
                          {item.title}
                        </Text>
                        <View style={styles.favMetaRow}>
                          <Text style={styles.favYear}>
                            {item.releaseDate?.slice(0, 4) || "—"}
                          </Text>
                          <View style={styles.dot} />
                          <Star
                            size={11}
                            color={colors.white}
                            fill={colors.white}
                          />
                          <Text style={styles.favRating}>
                            {item.voteAverage.toFixed(1)}
                          </Text>
                        </View>
                      </View>

                      <FavouriteButton
                        isFav
                        toggling={false}
                        onPress={() => onRemove(item.movieId)}
                        size="sm"
                      />
                    </View>
                  </GlassCard>
                </Pressable>
              </View>
            );
          }}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: spacing.tabBarClearance + insets.bottom,
          }}
        />
      )}

      <GlassModal
        visible={logoutModalVisible}
        onClose={() => setLogoutModalVisible(false)}
        title="Log out"
        subtitle="Are you sure you want to sign out of MoodMate?"
      >
        <View style={styles.modalActions}>
          <GlassButton
            title="Cancel"
            onPress={() => setLogoutModalVisible(false)}
            variant="glass"
            style={styles.modalBtn}
          />
          <GlassButton
            title="Log out"
            onPress={signOutSubmit}
            variant="primary"
            style={styles.modalBtn}
          />
        </View>
      </GlassModal>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  headerContent: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingTop: 16,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarRing: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.glassBorderSelected,
    backgroundColor: colors.glassStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  userInfo: {
    flex: 1,
    marginLeft: 14,
    marginRight: 10,
  },
  accountLabel: {
    ...typography.caption,
  },
  emailText: {
    ...typography.cardTitle,
    marginTop: 2,
  },
  countBadge: {
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glassBackground,
  },
  countValue: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.white,
  },
  countLabel: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 16,
  },
  sectionHeader: {
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: {
    ...typography.sectionTitle,
  },
  sectionSubtitle: {
    ...typography.secondary,
    marginTop: 2,
  },
  loadingWrap: {
    flex: 1,
  },
  skeletonList: {
    paddingHorizontal: spacing.screenHorizontal,
    gap: 12,
  },
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 16,
  },
  retryBtn: {
    minWidth: 130,
  },
  emptyWrap: {
    paddingHorizontal: spacing.screenHorizontal,
  },
  emptyTitle: {
    ...typography.cardTitle,
    textAlign: "center",
    marginBottom: 6,
  },
  emptyText: {
    ...typography.secondary,
    textAlign: "center",
  },
  itemWrap: {
    paddingHorizontal: spacing.screenHorizontal,
    marginBottom: 12,
  },
  favRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  poster: {
    width: 64,
    height: 94,
    borderRadius: radius.sm,
    backgroundColor: colors.backgroundSecondary,
  },
  posterFallback: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.glassBorderSubtle,
  },
  favInfo: {
    flex: 1,
    marginLeft: 14,
    marginRight: 10,
  },
  favTitle: {
    ...typography.cardTitle,
  },
  favMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 5,
  },
  favYear: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.textMuted,
    marginHorizontal: 3,
  },
  favRating: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.white,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  modalBtn: {
    flex: 1,
  },
});
