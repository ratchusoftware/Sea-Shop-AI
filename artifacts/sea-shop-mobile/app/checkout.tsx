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
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useListAddresses,
  useCreateOrder,
  useGetCart,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import type { Address } from '@workspace/api-client-react';

type PaymentMethod = 'cod' | 'upi';

export default function CheckoutScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [isPlacing, setIsPlacing] = useState(false);

  const { data: addresses, isLoading: addressesLoading } = useListAddresses();
  const { data: cart } = useGetCart();
  const createOrder = useCreateOrder();

  // Auto-select default address
  React.useEffect(() => {
    if (addresses && addresses.length > 0 && !selectedAddressId) {
      const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
      setSelectedAddressId(defaultAddr.id);
    }
  }, [addresses]);

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      Alert.alert('Select Address', 'Please select a delivery address');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setIsPlacing(true);
    try {
      const order = await createOrder.mutateAsync({
        data: {
          addressId: selectedAddressId,
          paymentMethod,
        },
      });
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Order Placed!',
        `Your order #${order.id} has been placed successfully`,
        [
          {
            text: 'Track Order',
            onPress: () => {
              router.replace('/(tabs)/orders');
            },
          },
        ],
      );
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        'Failed to place order. Please try again.';
      Alert.alert('Order Failed', message);
    } finally {
      setIsPlacing(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topInset + 8,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Checkout</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 100 }]}
      >
        {/* Delivery Address */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Delivery Address
          </Text>

          {addressesLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : addresses && addresses.length > 0 ? (
            <View style={styles.addressList}>
              {addresses.map((addr: Address) => {
                const isSelected = selectedAddressId === addr.id;
                return (
                  <TouchableOpacity
                    key={addr.id}
                    style={[
                      styles.addressCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: isSelected ? colors.primary : colors.border,
                        borderRadius: colors.radius,
                        borderWidth: isSelected ? 2 : 1,
                      },
                    ]}
                    onPress={() => {
                      setSelectedAddressId(addr.id);
                      Haptics.selectionAsync();
                    }}
                    activeOpacity={0.8}
                  >
                    <View style={styles.addressRadio}>
                      <View
                        style={[
                          styles.radioOuter,
                          { borderColor: isSelected ? colors.primary : colors.border },
                        ]}
                      >
                        {isSelected && (
                          <View
                            style={[styles.radioInner, { backgroundColor: colors.primary }]}
                          />
                        )}
                      </View>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={styles.addrLabelRow}>
                        <Text style={[styles.addrLabel, { color: colors.primary }]}>
                          {addr.label}
                        </Text>
                        {addr.isDefault && (
                          <View style={[styles.defaultBadge, { backgroundColor: colors.accent + '33' }]}>
                            <Text style={[styles.defaultBadgeText, { color: colors.accent }]}>
                              Default
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text style={[styles.addrName, { color: colors.foreground }]}>
                        {addr.fullName}
                      </Text>
                      <Text style={[styles.addrText, { color: colors.mutedForeground }]}>
                        {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}, {addr.city},{' '}
                        {addr.state} - {addr.pincode}
                      </Text>
                      <Text style={[styles.addrPhone, { color: colors.mutedForeground }]}>
                        {addr.phone}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <View
              style={[
                styles.noAddressBox,
                { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
              ]}
            >
              <Ionicons name="location-outline" size={32} color={colors.mutedForeground} />
              <Text style={[styles.noAddressText, { color: colors.mutedForeground }]}>
                No saved addresses. Add one to continue.
              </Text>
            </View>
          )}
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Payment Method</Text>
          <View style={styles.paymentOptions}>
            {([{ id: 'cod', label: 'Cash on Delivery', icon: 'cash-outline' }, { id: 'upi', label: 'UPI', icon: 'phone-portrait-outline' }] as const).map((method) => {
              const isSelected = paymentMethod === method.id;
              return (
                <TouchableOpacity
                  key={method.id}
                  style={[
                    styles.paymentOption,
                    {
                      backgroundColor: colors.card,
                      borderColor: isSelected ? colors.primary : colors.border,
                      borderRadius: colors.radius,
                      borderWidth: isSelected ? 2 : 1,
                    },
                  ]}
                  onPress={() => {
                    setPaymentMethod(method.id);
                    Haptics.selectionAsync();
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={method.icon}
                    size={24}
                    color={isSelected ? colors.primary : colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.paymentLabel,
                      { color: isSelected ? colors.primary : colors.foreground },
                    ]}
                  >
                    {method.label}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Order Summary */}
        {cart && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Order Summary</Text>
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
              ]}
            >
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                  Items ({cart.itemCount})
                </Text>
                <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                  ₹{cart.subtotal.toFixed(0)}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                  Delivery
                </Text>
                <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                  {cart.deliveryCharge === 0 ? 'Free' : `₹${cart.deliveryCharge.toFixed(0)}`}
                </Text>
              </View>
              {cart.discount > 0 && (
                <View style={styles.summaryRow}>
                  <Text style={{ color: '#16a34a', fontSize: 14 }}>Discount</Text>
                  <Text style={{ color: '#16a34a', fontSize: 14, fontWeight: '600' as const }}>
                    -₹{cart.discount.toFixed(0)}
                  </Text>
                </View>
              )}
              <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
              <View style={styles.summaryRow}>
                <Text style={[styles.totalLabel, { color: colors.foreground }]}>Total</Text>
                <Text style={[styles.totalValue, { color: colors.primary }]}>
                  ₹{cart.total.toFixed(0)}
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Place Order button */}
      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: bottomPad + 12,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.placeOrderBtn,
            { backgroundColor: !selectedAddressId ? colors.muted : colors.primary },
          ]}
          onPress={handlePlaceOrder}
          disabled={!selectedAddressId || isPlacing}
          activeOpacity={0.9}
        >
          {isPlacing ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <Text
              style={[
                styles.placeOrderText,
                { color: !selectedAddressId ? colors.mutedForeground : colors.primaryForeground },
              ]}
            >
              Place Order · ₹{cart?.total.toFixed(0) ?? '0'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 20, fontWeight: '700' as const },
  scrollContent: { padding: 16, gap: 20 },
  section: { gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700' as const },
  addressList: { gap: 10 },
  addressCard: { flexDirection: 'row' as const, padding: 14, gap: 12 },
  addressRadio: { paddingTop: 2 },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  addrLabelRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, marginBottom: 4 },
  addrLabel: { fontSize: 12, fontWeight: '700' as const, textTransform: 'uppercase' as const },
  defaultBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  defaultBadgeText: { fontSize: 10, fontWeight: '600' as const },
  addrName: { fontSize: 14, fontWeight: '600' as const },
  addrText: { fontSize: 13, lineHeight: 20, marginTop: 2 },
  addrPhone: { fontSize: 13, marginTop: 2 },
  noAddressBox: {
    borderWidth: 1,
    padding: 24,
    alignItems: 'center' as const,
    gap: 8,
  },
  noAddressText: { fontSize: 14, textAlign: 'center' as const },
  paymentOptions: { gap: 10 },
  paymentOption: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    padding: 14,
    gap: 12,
  },
  paymentLabel: { flex: 1, fontSize: 15, fontWeight: '500' as const },
  summaryCard: { borderWidth: 1, padding: 16, gap: 12 },
  summaryRow: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const },
  summaryLabel: { fontSize: 14 },
  summaryValue: { fontSize: 14, fontWeight: '500' as const },
  summaryDivider: { height: 1 },
  totalLabel: { fontSize: 16, fontWeight: '700' as const },
  totalValue: { fontSize: 20, fontWeight: '700' as const },
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  placeOrderBtn: {
    alignItems: 'center' as const,
    paddingVertical: 16,
    borderRadius: 12,
  },
  placeOrderText: { fontSize: 16, fontWeight: '700' as const },
});
