import React from 'react';
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useGetFeaturedProducts,
  useGetCart,
  useListCategories,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { ProductCard } from '@/components/ProductCard';

const CATEGORY_ICONS: Record<string, string> = {
  salmon: 'fish',
  tuna: 'fish',
  prawn: 'fish',
  shrimp: 'fish',
  crab: 'fish',
  lobster: 'fish',
  squid: 'fish',
  oyster: 'fish',
};

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const { data: featured, isLoading, refetch, isRefetching } = useGetFeaturedProducts();
  const { data: categories } = useListCategories();
  const { data: cart } = useGetCart();

  const cartCount = cart?.itemCount ?? 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={refetch}
          tintColor={colors.primary}
        />
      }
    >
      {/* Hero Header */}
      <LinearGradient
        colors={[colors.primary, colors.primary + 'cc']}
        style={[styles.header, { paddingTop: topInset + 16 }]}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.brandName}>Sea-Shop</Text>
            <Text style={styles.brandTagline}>Fresh from the ocean, to your door</Text>
          </View>
          <TouchableOpacity
            style={styles.cartIconBtn}
            onPress={() => router.push('/(tabs)/cart')}
          >
            <Ionicons name="cart-outline" size={22} color="#fff" />
            {cartCount > 0 && (
              <View style={[styles.cartBadge, { backgroundColor: colors.accent }]}>
                <Text style={[styles.cartBadgeText, { color: colors.accentForeground }]}>
                  {cartCount > 9 ? '9+' : cartCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.searchTrigger}
          onPress={() => router.push('/(tabs)/shop')}
        >
          <Ionicons name="search-outline" size={16} color="rgba(255,255,255,0.75)" />
          <Text style={styles.searchPlaceholder}>Search fish, seafood...</Text>
        </TouchableOpacity>
      </LinearGradient>

      {isLoading ? (
        <View style={[styles.loadingBox, { backgroundColor: colors.background }]}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <View style={[styles.body, { paddingBottom: bottomPad + 16 }]}>
          {/* Categories */}
          {categories && categories.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Shop by Category
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.hScrollContent}
              >
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryChip,
                      { backgroundColor: colors.card, borderColor: colors.border },
                    ]}
                    onPress={() =>
                      router.push({
                        pathname: '/(tabs)/shop',
                        params: { categoryId: String(cat.id) },
                      })
                    }
                    activeOpacity={0.8}
                  >
                    <Ionicons name="fish-outline" size={16} color={colors.primary} />
                    <Text style={[styles.categoryChipText, { color: colors.foreground }]}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Today's Catch */}
          {(featured?.todaysCatch?.length ?? 0) > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionRow}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Today's Catch
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    router.push({ pathname: '/(tabs)/shop', params: { todaysCatch: '1' } })
                  }
                >
                  <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
                </TouchableOpacity>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.hScrollContent}
              >
                {featured?.todaysCatch.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onPress={() =>
                      router.push({
                        pathname: '/product/[id]',
                        params: { id: String(p.id) },
                      })
                    }
                    compact
                  />
                ))}
              </ScrollView>
            </View>
          )}

          {/* Best Sellers */}
          {(featured?.bestSellers?.length ?? 0) > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionRow}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Best Sellers
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    router.push({ pathname: '/(tabs)/shop', params: { bestSeller: '1' } })
                  }
                >
                  <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
                </TouchableOpacity>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.hScrollContent}
              >
                {featured?.bestSellers.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onPress={() =>
                      router.push({
                        pathname: '/product/[id]',
                        params: { id: String(p.id) },
                      })
                    }
                    compact
                  />
                ))}
              </ScrollView>
            </View>
          )}

          {/* New Arrivals */}
          {(featured?.recentlyAdded?.length ?? 0) > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                New Arrivals
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.hScrollContent}
              >
                {featured?.recentlyAdded.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onPress={() =>
                      router.push({
                        pathname: '/product/[id]',
                        params: { id: String(p.id) },
                      })
                    }
                    compact
                  />
                ))}
              </ScrollView>
            </View>
          )}

          {/* Empty fallback */}
          {!isLoading &&
            !featured?.todaysCatch?.length &&
            !featured?.bestSellers?.length &&
            !featured?.recentlyAdded?.length && (
              <View style={styles.emptyState}>
                <Ionicons name="fish-outline" size={48} color={colors.mutedForeground} />
                <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                  No featured products yet
                </Text>
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  Check back soon for fresh arrivals
                </Text>
              </View>
            )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 12,
  },
  headerTop: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'flex-start' as const,
  },
  brandName: {
    fontSize: 26,
    fontWeight: '700' as const,
    color: '#fff',
    letterSpacing: 0.5,
  },
  brandTagline: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
  cartIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  cartBadge: {
    position: 'absolute' as const,
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    fontSize: 10,
    fontWeight: '700' as const,
  },
  searchTrigger: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  searchPlaceholder: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 14,
  },
  loadingBox: {
    height: 300,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  body: {
    padding: 16,
    gap: 24,
  },
  section: {
    gap: 12,
  },
  sectionRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600' as const,
  },
  hScrollContent: {
    paddingRight: 4,
    gap: 0,
  },
  categoryChip: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '500' as const,
  },
  emptyState: {
    alignItems: 'center' as const,
    paddingVertical: 48,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
  },
  emptyText: {
    fontSize: 14,
  },
});
