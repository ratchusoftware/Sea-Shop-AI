import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useGetCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { CartItemRow } from '@/components/CartItemRow';
import { useAuth } from '@/context/AuthContext';

export default function CartScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const { data: cart, isLoading, refetch, isRefetching } = useGetCart();
  const removeItem = useRemoveCartItem();
  const updateItem = useUpdateCartItem();

  const handleUpdateQuantity = async (id: number, quantity: number) => {
    setUpdatingId(id);
    try {
      await updateItem.mutateAsync({ id, data: { quantity } });
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
    } catch {
      Alert.alert('Error', 'Could not update item');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemove = async (id: number) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setUpdatingId(id);
    try {
      await removeItem.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
    } catch {
      Alert.alert('Error', 'Could not remove item');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCheckout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!user) {
      router.push('/auth/login');
    } else {
      router.push('/checkout');
    }
  };

  const items = cart?.items ?? [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topInset + 12,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>My Cart</Text>
        {items.length > 0 && (
          <Text style={[styles.headerCount, { color: colors.mutedForeground }]}>
            {cart?.itemCount} item{(cart?.itemCount ?? 0) !== 1 ? 's' : ''}
          </Text>
        )}
      </View>

      {isLoading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : items.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="cart-outline" size={56} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Your cart is empty</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Browse fresh fish and add to cart
          </Text>
          <TouchableOpacity
            style={[styles.shopBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/(tabs)/shop')}
          >
            <Text style={[styles.shopBtnText, { color: colors.primaryForeground }]}>
              Browse Products
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[styles.scrollContent]}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={refetch}
                tintColor={colors.primary}
              />
            }
          >
            {/* Cart Items */}
            <View style={styles.itemsList}>
              {items.map((item) => (
                <CartItemRow
                  key={item.id}
                  item={item}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemove={handleRemove}
                  isUpdating={updatingId === item.id}
                />
              ))}
            </View>

            {/* Price Breakdown */}
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
              ]}
            >
              <Text style={[styles.summaryTitle, { color: colors.foreground }]}>
                Order Summary
              </Text>
              <View style={styles.summaryRows}>
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                    Subtotal
                  </Text>
                  <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                    ₹{cart?.subtotal.toFixed(0)}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                    Delivery
                  </Text>
                  <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                    {(cart?.deliveryCharge ?? 0) === 0
                      ? 'Free'
                      : `₹${cart?.deliveryCharge.toFixed(0)}`}
                  </Text>
                </View>
                {(cart?.packingCharge ?? 0) > 0 && (
                  <View style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                      Packing
                    </Text>
                    <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                      ₹{cart?.packingCharge.toFixed(0)}
                    </Text>
                  </View>
                )}
                {(cart?.discount ?? 0) > 0 && (
                  <View style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, { color: '#16a34a' }]}>Discount</Text>
                    <Text style={[styles.summaryValue, { color: '#16a34a' }]}>
                      -₹{cart?.discount.toFixed(0)}
                    </Text>
                  </View>
                )}
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.summaryRow}>
                  <Text style={[styles.totalLabel, { color: colors.foreground }]}>Total</Text>
                  <Text style={[styles.totalValue, { color: colors.primary }]}>
                    ₹{cart?.total.toFixed(0)}
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Checkout button */}
          <View
            style={[
              styles.checkoutBar,
              {
                backgroundColor: colors.background,
                borderTopColor: colors.border,
                paddingBottom: bottomPad + 12,
              },
            ]}
          >
            <TouchableOpacity
              style={[styles.checkoutBtn, { backgroundColor: colors.primary }]}
              onPress={handleCheckout}
              activeOpacity={0.9}
            >
              <Text style={[styles.checkoutBtnText, { color: colors.primaryForeground }]}>
                {user ? 'Proceed to Checkout' : 'Sign in to Checkout'}
              </Text>
              <Ionicons name="arrow-forward" size={18} color={colors.primaryForeground} />
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row' as const,
    alignItems: 'baseline' as const,
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
  },
  headerCount: {
    fontSize: 14,
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 10,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center' as const,
  },
  shopBtn: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  shopBtnText: {
    fontSize: 15,
    fontWeight: '600' as const,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  itemsList: {
    gap: 10,
  },
  summaryCard: {
    borderWidth: 1,
    padding: 16,
    marginTop: 8,
    gap: 14,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
  },
  summaryRows: {
    gap: 10,
  },
  summaryRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500' as const,
  },
  divider: {
    height: 1,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700' as const,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700' as const,
  },
  checkoutBar: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  checkoutBtn: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  checkoutBtnText: {
    fontSize: 16,
    fontWeight: '700' as const,
  },
});
