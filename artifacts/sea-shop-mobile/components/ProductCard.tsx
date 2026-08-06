import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { Product } from '@workspace/api-client-react';

interface Props {
  product: Product;
  onPress: () => void;
  compact?: boolean;
}

export function ProductCard({ product, onPress, compact }: Props) {
  const colors = useColors();
  const price = product.offerPrice ?? product.price;
  const hasDiscount = product.offerPrice != null && product.offerPrice < product.price;
  const isOutOfStock = product.stockStatus === 'out_of_stock';
  const imageHeight = compact ? 100 : 130;
  const cardWidth = compact ? 150 : undefined;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
          width: cardWidth,
          marginHorizontal: compact ? 4 : 0,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View
        style={[
          styles.imageContainer,
          { backgroundColor: colors.muted, borderRadius: colors.radius, height: imageHeight },
        ]}
      >
        {product.images?.[0] ? (
          <Image
            source={{ uri: product.images[0] }}
            style={styles.image}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View style={styles.imageFallback}>
            <Ionicons name="fish-outline" size={32} color={colors.mutedForeground} />
          </View>
        )}
        {product.isTodaysCatch && (
          <View style={[styles.badge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.badgeText, { color: colors.primaryForeground }]}>
              Catch
            </Text>
          </View>
        )}
        {product.isBestSeller && !product.isTodaysCatch && (
          <View style={[styles.badge, { backgroundColor: colors.accent }]}>
            <Text style={[styles.badgeText, { color: colors.accentForeground }]}>
              Top Seller
            </Text>
          </View>
        )}
        {isOutOfStock && (
          <View style={styles.outOfStockOverlay}>
            <Text style={styles.outOfStockText}>Out of Stock</Text>
          </View>
        )}
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={2}>
          {product.name}
        </Text>
        {product.origin && (
          <Text style={[styles.origin, { color: colors.mutedForeground }]} numberOfLines={1}>
            {product.origin}
          </Text>
        )}
        <View style={styles.priceRow}>
          <Text style={[styles.price, { color: colors.primary }]}>
            ₹{price.toFixed(0)}
          </Text>
          <Text style={[styles.unit, { color: colors.mutedForeground }]}>/{product.unit}</Text>
          {hasDiscount && (
            <Text style={[styles.originalPrice, { color: colors.mutedForeground }]}>
              ₹{product.price.toFixed(0)}
            </Text>
          )}
        </View>
        {(product.rating ?? 0) > 0 && (
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={11} color={colors.accent} />
            <Text style={[styles.ratingText, { color: colors.mutedForeground }]}>
              {product.rating?.toFixed(1)} ({product.reviewCount ?? 0})
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageContainer: {
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.4,
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600' as const,
  },
  info: {
    padding: 10,
    gap: 3,
  },
  name: {
    fontSize: 13,
    fontWeight: '600' as const,
    lineHeight: 18,
  },
  origin: {
    fontSize: 11,
  },
  priceRow: {
    flexDirection: 'row' as const,
    alignItems: 'baseline' as const,
    gap: 3,
    marginTop: 2,
  },
  price: {
    fontSize: 15,
    fontWeight: '700' as const,
  },
  unit: {
    fontSize: 11,
  },
  originalPrice: {
    fontSize: 12,
    textDecorationLine: 'line-through' as const,
  },
  ratingRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 3,
  },
  ratingText: {
    fontSize: 11,
  },
});
