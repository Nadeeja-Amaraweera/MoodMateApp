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
import { useAuthActions } from "@/features/auth/useAuth";
import { FavouriteMovie } from "@/features/favourites/favoritesTypes";
import {
  getFavourites,
  removeFavourite,
} from "@/services/firebase/firestoreService";
import { colors, radius, spacing, typography } from "@/theme";
import { useFocusEffect, useRouter } from "expo-router";
import { ChevronRight, Lock, LogOut, Mail, ShieldCheck, UserRound } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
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

  const displayName = user.displayName || user.email?.split("@")[0] || "Movie Lover";

  const profileHeader = (
    <View style={styles.headerContent}>
      {/* Profile Info Card */}
      <GlassCard intensity="strong" padding={18} animateOnMount>
        <View style={styles.profileRow}>
          <View style={styles.avatarRing}>
            <UserRound size={24} color={colors.white} strokeWidth={1.8} />
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.displayName} numberOfLines={1}>
              {displayName}
            </Text>
            <Text style={styles.emailText} numberOfLines={1}>
              {user.email}
            </Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countValue}>{favorites.length}</Text>
            <Text style={styles.countLabel}>Saved</Text>
          </View>
        </View>
      </GlassCard>

      {/* Account Details */}
      <GlassCard
        intensity="default"
        padding={16}
        animateOnMount
        entranceDelay={60}
        style={styles.accountCard}
      >
        <Text style={styles.cardTitle}>Account Details</Text>

        <View style={styles.infoRow}>
          <Mail size={15} color={colors.textSecondary} strokeWidth={1.8} />
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue} numberOfLines={1}>
            {user.email}
          </Text>
        </View>

        <View style={styles.rowDivider} />

        <View style={styles.infoRow}>
          <ShieldCheck size={15} color={colors.textSecondary} strokeWidth={1.8} />
          <Text style={styles.infoLabel}>Status</Text>
          <Text style={styles.infoValue}>
            {user.emailVerified ? "Verified" : "Active Account"}
          </Text>
        </View>

        <View style={styles.rowDivider} />

        <Pressable
          onPress={() => router.push("/(tabs)/change-password")}
          accessibilityRole="button"
          accessibilityLabel="Change Password"
          style={styles.settingsRow}
        >
          <Lock size={15} color={colors.white} strokeWidth={1.8} />
          <Text style={styles.settingsLabel}>Change Password</Text>
          <ChevronRight size={16} color={colors.textSecondary} />
        </Pressable>

        <View style={styles.signOutWrap}>
          <GlassButton
            title="Sign Out"
            onPress={() => setLogoutModalVisible(true)}
            variant="glass"
            leftIcon={<LogOut size={16} color={colors.white} strokeWidth={1.9} />}
          />
        </View>
      </GlassCard>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Favourite Movies</Text>
        <Text style={styles.sectionSubtitle}>
          {favorites.length === 0
            ? "Movies you save will appear here"
            : `${favorites.length} saved film${favorites.length === 1 ? "" : "s"}`}
        </Text>
      </View>
    </View>
  );

  return (
    <GlassBackground>
      <GlassHeader
        title="Profile"
        subtitle="Account & saved collection"
        scrollY={scrollY}
        rightAction={
          <GlassIconButton
            icon={<LogOut size={18} color={colors.white} strokeWidth={1.9} />}
            onPress={() => setLogoutModalVisible(true)}
            accessibilityLabel="Sign out"
            size={40}
          />
        }
      />

      {loading ? (
        <View style={styles.flex}>
          {profileHeader}
          <View style={styles.skeletonGrid}>
            <GlassSkeleton width="48%" height={240} borderRadius={radius.lg} />
            <GlassSkeleton width="48%" height={240} borderRadius={radius.lg} />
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
          numColumns={2}
          keyExtractor={(item) => String(item.movieId)}
          columnWrapperStyle={styles.gridRow}
          ListHeaderComponent={profileHeader}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <GlassCard intensity="subtle" padding={22}>
                <Text style={styles.emptyTitle}>No favourites yet</Text>
                <Text style={styles.emptyText}>
                  Explore movies and tap the heart icon to build your collection.
                </Text>
                <GlassButton
                  title="Explore Movies"
                  onPress={() => router.navigate("/(tabs)/explore")}
                  variant="glass"
                  style={styles.exploreBtn}
                />
              </GlassCard>
            </View>
          }
          renderItem={({ item, index }) => (
            <View style={styles.gridItem}>
              <PosterGridCard
                id={item.movieId}
                title={item.title}
                posterPath={item.posterPath}
                releaseDate={item.releaseDate}
                voteAverage={item.voteAverage}
                index={index}
                onRemoveFavourite={() => onRemove(item.movieId)}
                onPress={() =>
                  router.push({
                    pathname: "/movie/[id]",
                    params: { id: String(item.movieId) },
                  })
                }
              />
            </View>
          )}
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
        title="Sign out"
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
            title="Sign out"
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
    width: 54,
    height: 54,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.glassBorderSelected,
    backgroundColor: colors.accentIndigoSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  userInfo: {
    flex: 1,
    marginLeft: 14,
    marginRight: 10,
  },
  displayName: {
    ...typography.cardTitle,
    fontSize: 18,
  },
  emailText: {
    ...typography.secondary,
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
  accountCard: {
    marginTop: 14,
  },
  cardTitle: {
    ...typography.cardTitle,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  infoLabel: {
    ...typography.secondary,
    width: 56,
  },
  infoValue: {
    ...typography.body,
    fontSize: 14,
    flex: 1,
    textAlign: "right",
  },
  rowDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 10,
  },
  signOutWrap: {
    marginTop: 14,
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6,
  },
  settingsLabel: {
    ...typography.body,
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  sectionHeader: {
    marginTop: 22,
    marginBottom: 14,
  },
  sectionTitle: {
    ...typography.sectionTitle,
  },
  sectionSubtitle: {
    ...typography.secondary,
    marginTop: 2,
  },
  skeletonGrid: {
    paddingHorizontal: spacing.screenHorizontal,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 14,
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
  exploreBtn: {
    marginTop: 16,
  },
  gridRow: {
    paddingHorizontal: spacing.screenHorizontal,
    gap: 12,
    marginBottom: 12,
  },
  gridItem: {
    flex: 1,
    maxWidth: "48.5%",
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
