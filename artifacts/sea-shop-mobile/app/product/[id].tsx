import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useGetProduct,
  useAddCartItem,
  useListProductReviews,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';

export default function ProductDetailScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const [selectedCut, setSelectedCut] = useState<string>('');
  const [selectedWeight, setSelectedWeight] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  const { data: product, isLoading, error } = useGetProduct(Number(id));
  const { data: reviews } = useListProductReviews(Number(id));
  const addToCart = useAddCartItem();

  // Pre-select first options once product loads
  React.useEffect(() => {
    if (product) {
      if (product.availableCuts?.length && !selectedCut) {
        setSelectedCut(product.availableCuts[0]);
      }
      if (product.availableWeights?.length && !selectedWeight) {
        setSelectedWeight(product.availableWeights[0]);
      }
    }
  }, [product?.id]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (!selectedCut) {
      Alert.alert('Select Cut', 'Please select a cut style');
      return;
    }
    if (!selectedWeight) {
      Alert.alert('Select Weight', 'Please select a weight option');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setAddingToCart(true);
    try {
      await addToCart.mutateAsync({
        data: {
          productId: product.id,
          quantity,
          cut: selectedCut,
          weight: selectedWeight,
        },
      });
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      Alert.alert('Added to Cart', `${product.name} added to your cart`, [
        { text: 'Continue Shopping', style: 'cancel' },
        { text: 'View Cart', onPress: () => router.push('/(tabs)/cart') },
      ]);
    } catch {
      Alert.alert('Error', 'Could not add to cart. Please try again.');
    } finally {
      setAddingToCart(false);
    }
  };

  const price = product ? (product.offerPrice ?? product.price) : 0;
  const hasDiscount =
    product?.offerPrice != null && product.offerPrice < product.price;

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.destructive} />
        <Text style={[styles.errorText, { color: colors.foreground }]}>Product not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[styles.backLink, { color: colors.primary }]}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isOutOfStock = product.stockStatus === 'out_of_stock';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Product Image */}
        <View style={[styles.imageContainer, { backgroundColor: colors.muted }]}>
          {product.images?.[0] ? (
            <Image
              source={{ uri: product.images[0] }}
              style={styles.productImage}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View style={styles.imageFallback}>
              <Ionicons name="fish-outline" size={64} color={colors.mutedForeground} />
            </View>
          )}
          {/* Back button */}
          <TouchableOpacity
            style={[styles.backBtn, { top: topInset + 8, backgroundColor: 'rgba(0,0,0,0.4)' }]}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
          {/* Cart button */}
          <TouchableOpacity
            style={[styles.cartBtn, { top: topInset + 8, backgroundColor: 'rgba(0,0,0,0.4)' }]}
            onPress={() => router.push('/(tabs)/cart')}
          >
            <Ionicons name="cart-outline" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {/* Name + badges */}
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.productName, { color: colors.foreground }]}>
                {product.name}
              </Text>
              {product.scientificName && (
                <Text style={[styles.scientificName, { color: colors.mutedForeground }]}>
                  {product.scientificName}
                </Text>
              )}
            </View>
            <View style={styles.badges}>
              {product.isTodaysCatch && (
                <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                  <Text style={[styles.badgeText, { color: colors.primaryForeground }]}>
                    Today's Catch
                  </Text>
                </View>
              )}
              {product.isBestSeller && (
                <View style={[styles.badge, { backgroundColor: colors.accent + '33', borderWidth: 1, borderColor: colors.accent }]}>
                  <Text style={[styles.badgeText, { color: colors.accent }]}>Best Seller</Text>
                </View>
              )}
            </View>
          </View>

          {/* Origin */}
          {product.origin && (
            <View style={styles.originRow}>
              <Ionicons name="location-outline" size={14} color={colors.mutedForeground} />
              <Text style={[styles.origin, { color: colors.mutedForeground }]}>{product.origin}</Text>
            </View>
          )}

          {/* Price */}
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.primary }]}>₹{price.toFixed(0)}</Text>
            <Text style={[styles.unit, { color: colors.mutedForeground }]}>/{product.unit}</Text>
            {hasDiscount && (
              <Text style={[styles.originalPrice, { color: colors.mutedForeground }]}>
                ₹{product.price.toFixed(0)}
              </Text>
            )}
            {hasDiscount && (
              <View style={[styles.discountBadge, { backgroundColor: '#16a34a22' }]}>
                <Text style={{ color: '#16a34a', fontSize: 12, fontWeight: '600' as const }}>
                  {Math.round((1 - (product.offerPrice ?? product.price) / product.price) * 100)}% off
                </Text>
              </View>
            )}
          </View>

          {/* Rating */}
          {(product.rating ?? 0) > 0 && (
            <View style={styles.ratingRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Ionicons
                  key={s}
                  name={s <= Math.round(product.rating ?? 0) ? 'star' : 'star-outline'}
                  size={16}
                  color={colors.accent}
                />
              ))}
              <Text style={[styles.ratingText, { color: colors.mutedForeground }]}>
                {product.rating?.toFixed(1)} ({product.reviewCount ?? 0} reviews)
              </Text>
            </View>
          )}

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Cut Selection */}
          {product.availableCuts && product.availableCuts.length > 0 && (
            <View style={styles.selectorSection}>
              <Text style={[styles.selectorLabel, { color: colors.foreground }]}>
                Cut Style
              </Text>
              <View style={styles.chipRow}>
                {product.availableCuts.map((cut) => {
                  const isSelected = selectedCut === cut;
                  return (
                    <TouchableOpacity
                      key={cut}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: isSelected ? colors.primary : colors.card,
                          borderColor: isSelected ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => {
                        setSelectedCut(cut);
                        Haptics.selectionAsync();
                      }}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          { color: isSelected ? colors.primaryForeground : colors.foreground },
                        ]}
                      >
                        {cut}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Weight Selection */}
          {product.availableWeights && product.availableWeights.length > 0 && (
            <View style={styles.selectorSection}>
              <Text style={[styles.selectorLabel, { color: colors.foreground }]}>
                Weight
              </Text>
              <View style={styles.chipRow}>
                {product.availableWeights.map((wt) => {
                  const isSelected = selectedWeight === wt;
                  return (
                    <TouchableOpacity
                      key={wt}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: isSelected ? colors.primary : colors.card,
                          borderColor: isSelected ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => {
                        setSelectedWeight(wt);
                        Haptics.selectionAsync();
                      }}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          { color: isSelected ? colors.primaryForeground : colors.foreground },
                        ]}
                      >
                        {wt}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Quantity */}
          <View style={styles.selectorSection}>
            <Text style={[styles.selectorLabel, { color: colors.foreground }]}>Quantity</Text>
            <View style={styles.qtyRow}>
              <TouchableOpacity
                style={[styles.qtyBtn, { borderColor: colors.border }]}
                onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
              >
                <Ionicons name="remove" size={18} color={quantity <= 1 ? colors.mutedForeground : colors.foreground} />
              </TouchableOpacity>
              <Text style={[styles.qtyValue, { color: colors.foreground }]}>{quantity}</Text>
              <TouchableOpacity
                style={[styles.qtyBtn, { borderColor: colors.border }]}
                onPress={() => setQuantity((q) => q + 1)}
              >
                <Ionicons name="add" size={18} color={colors.foreground} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Description */}
          {product.description && (
            <>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.descSection}>
                <Text style={[styles.selectorLabel, { color: colors.foreground }]}>
                  About this fish
                </Text>
                <Text style={[styles.description, { color: colors.mutedForeground }]}>
                  {product.description}
                </Text>
              </View>
            </>
          )}

          {/* Reviews preview */}
          {reviews && reviews.length > 0 && (
            <>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.descSection}>
                <Text style={[styles.selectorLabel, { color: colors.foreground }]}>
                  Customer Reviews
                </Text>
                {reviews.slice(0, 3).map((review) => (
                  <View key={review.id} style={[styles.reviewCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                    <View style={styles.reviewHeader}>
                      <Text style={[styles.reviewerName, { color: colors.foreground }]}>
                        {review.userName}
                      </Text>
                      <View style={styles.reviewStars}>
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Ionicons
                            key={s}
                            name={s <= review.rating ? 'star' : 'star-outline'}
                            size={12}
                            color={colors.accent}
                          />
                        ))}
                      </View>
                    </View>
                    {review.comment && (
                      <Text style={[styles.reviewComment, { color: colors.mutedForeground }]}>
                        {review.comment}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            </>
          )}

          <View style={{ height: bottomPad + 100 }} />
        </View>
      </ScrollView>

      {/* Add to Cart button */}
      <View
        style={[
          styles.addToCartBar,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: bottomPad + 12,
          },
        ]}
      >
        <View style={styles.cartBarTotal}>
          <Text style={[styles.cartBarLabel, { color: colors.mutedForeground }]}>Total</Text>
          <Text style={[styles.cartBarPrice, { color: colors.primary }]}>
            ₹{(price * quantity).toFixed(0)}
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.addToCartBtn,
            {
              backgroundColor: isOutOfStock ? colors.muted : colors.primary,
              flex: 1,
            },
          ]}
          onPress={handleAddToCart}
          disabled={isOutOfStock || addingToCart}
          activeOpacity={0.9}
        >
          {addingToCart ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <>
              <Ionicons
                name="cart-outline"
                size={18}
                color={isOutOfStock ? colors.mutedForeground : colors.primaryForeground}
              />
              <Text
                style={[
                  styles.addToCartText,
                  { color: isOutOfStock ? colors.mutedForeground : colors.primaryForeground },
                ]}
              >
                {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 12,
  },
  errorText: { fontSize: 18, fontWeight: '600' as const },
  backLink: { fontSize: 15 },
  imageContainer: {
    height: 300,
    position: 'relative' as const,
  },
  productImage: { width: '100%', height: '100%' },
  imageFallback: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  backBtn: {
    position: 'absolute' as const,
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  cartBtn: {
    position: 'absolute' as const,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  content: { padding: 16, gap: 16 },
  titleRow: {
    flexDirection: 'row' as const,
    gap: 12,
    alignItems: 'flex-start' as const,
  },
  productName: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
  scientificName: { fontSize: 13, fontStyle: 'italic' as const, marginTop: 2 },
  badges: { gap: 6 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: { fontSize: 10, fontWeight: '700' as const, textTransform: 'uppercase' as const },
  originRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 4 },
  origin: { fontSize: 13 },
  priceRow: { flexDirection: 'row' as const, alignItems: 'baseline' as const, gap: 6 },
  price: { fontSize: 26, fontWeight: '700' as const },
  unit: { fontSize: 14 },
  originalPrice: { fontSize: 16, textDecorationLine: 'line-through' as const },
  discountBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  ratingRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 4 },
  ratingText: { fontSize: 13, marginLeft: 4 },
  divider: { height: 1, marginVertical: 4 },
  selectorSection: { gap: 10 },
  selectorLabel: { fontSize: 15, fontWeight: '600' as const },
  chipRow: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  chipText: { fontSize: 14, fontWeight: '500' as const },
  qtyRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 16 },
  qtyBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  qtyValue: { fontSize: 18, fontWeight: '600' as const, minWidth: 24, textAlign: 'center' as const },
  descSection: { gap: 10 },
  description: { fontSize: 14, lineHeight: 22 },
  reviewCard: { borderWidth: 1, padding: 12, gap: 6 },
  reviewHeader: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const },
  reviewerName: { fontSize: 13, fontWeight: '600' as const },
  reviewStars: { flexDirection: 'row' as const, gap: 2 },
  reviewComment: { fontSize: 13, lineHeight: 20 },
  addToCartBar: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 12,
  },
  cartBarTotal: { gap: 2 },
  cartBarLabel: { fontSize: 11 },
  cartBarPrice: { fontSize: 20, fontWeight: '700' as const },
  addToCartBtn: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  addToCartText: { fontSize: 16, fontWeight: '700' as const },
});
