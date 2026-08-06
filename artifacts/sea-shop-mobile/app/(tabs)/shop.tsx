import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useListCategories, useListProducts } from '@workspace/api-client-react';
import type { Product } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { ProductCard } from '@/components/ProductCard';

export default function ShopScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    categoryId?: string;
    todaysCatch?: string;
    bestSeller?: string;
  }>();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const [search, setSearch] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    params.categoryId ? parseInt(params.categoryId, 10) : null,
  );

  useEffect(() => {
    if (params.categoryId) setSelectedCategoryId(parseInt(params.categoryId, 10));
  }, [params.categoryId]);

  const { data: categories } = useListCategories();
  const {
    data: productList,
    isLoading,
    refetch,
    isRefetching,
  } = useListProducts({
    categoryId: selectedCategoryId ?? undefined,
    search: search.trim() || undefined,
    todaysCatch: params.todaysCatch === '1' ? true : undefined,
    bestSeller: params.bestSeller === '1' ? true : undefined,
    limit: 50,
  });

  const products: Product[] = productList?.items ?? [];

  const renderProduct = useCallback(
    ({ item, index }: { item: Product; index: number }) => (
      <View style={[styles.gridCell, index % 2 === 0 ? styles.gridCellLeft : styles.gridCellRight]}>
        <ProductCard
          product={item}
          onPress={() =>
            router.push({ pathname: '/product/[id]', params: { id: String(item.id) } })
          }
        />
      </View>
    ),
    [router],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Fixed Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
            paddingTop: topInset + 8,
          },
        ]}
      >
        {/* Search bar */}
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search-outline" size={18} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search fish, seafood..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            autoCorrect={false}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>

        {/* Category filters */}
        {categories && categories.length > 0 && (
          <FlatList
            horizontal
            data={[{ id: null, name: 'All', slug: 'all', productCount: 0 }, ...categories]}
            keyExtractor={(c) => String(c.id ?? 'all')}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
            renderItem={({ item: cat }) => {
              const isActive = cat.id === selectedCategoryId;
              return (
                <TouchableOpacity
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor: isActive ? colors.primary : colors.card,
                      borderColor: isActive ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedCategoryId(cat.id as number | null)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      { color: isActive ? colors.primaryForeground : colors.foreground },
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        )}
      </View>

      {/* Product grid */}
      {isLoading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(p) => String(p.id)}
          numColumns={2}
          renderItem={renderProduct}
          contentContainerStyle={[
            styles.gridContent,
            { paddingBottom: bottomPad + 16 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={colors.primary}
            />
          }
          scrollEnabled={!!products.length}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="fish-outline" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                No products found
              </Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Try a different search or category
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
    paddingBottom: 8,
    gap: 10,
    paddingHorizontal: 16,
  },
  searchBar: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  categoryList: {
    paddingRight: 4,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '500' as const,
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  gridContent: {
    padding: 12,
    gap: 0,
  },
  gridCell: {
    flex: 1,
    padding: 4,
  },
  gridCellLeft: {
    paddingLeft: 4,
    paddingRight: 4,
  },
  gridCellRight: {
    paddingLeft: 4,
    paddingRight: 4,
  },
  emptyState: {
    alignItems: 'center' as const,
    paddingTop: 80,
    gap: 8,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    textAlign: 'center' as const,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center' as const,
  },
});
