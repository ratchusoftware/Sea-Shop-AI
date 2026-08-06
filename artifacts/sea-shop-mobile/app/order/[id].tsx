import React from 'react';
import {
  ActivityIndicator,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGetOrder } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';

const ORDER_STEPS = [
  { status: 'placed', label: 'Order Placed', icon: 'receipt-outline' },
  { status: 'confirmed', label: 'Confirmed', icon: 'checkmark-circle-outline' },
  { status: 'cleaning', label: 'Cleaning', icon: 'water-outline' },
  { status: 'packing', label: 'Packing', icon: 'cube-outline' },
  { status: 'out_for_delivery', label: 'Out for Delivery', icon: 'bicycle-outline' },
  { status: 'delivered', label: 'Delivered', icon: 'home-outline' },
];

const STATUS_ORDER = [
  'placed', 'confirmed', 'cleaning', 'packing', 'out_for_delivery', 'delivered',
];

export default function OrderDetailScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const { data: order, isLoading, error } = useGetOrder(Number(id));

  const isCancelled = order?.status === 'cancelled' || order?.status === 'refunded';
  const currentStepIndex = STATUS_ORDER.indexOf(order?.status ?? '');

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error || !order) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.foreground }]}>Order not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[{ color: colors.primary, fontSize: 15 }]}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const date = new Date(order.createdAt).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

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
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            Order #{order.id}
          </Text>
          <Text style={[styles.headerDate, { color: colors.mutedForeground }]}>{date}</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 16 }]}
      >
        {/* Tracking Timeline */}
        {!isCancelled && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Order Status
            </Text>
            <View style={styles.timeline}>
              {ORDER_STEPS.map((step, idx) => {
                const isCompleted = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                const isLast = idx === ORDER_STEPS.length - 1;

                // Find matching tracking event
                const event = order.trackingTimeline?.find(
                  (e) => e.status === step.status,
                );
                const eventTime = event?.timestamp
                  ? new Date(event.timestamp).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : null;

                return (
                  <View key={step.status} style={styles.timelineStep}>
                    {/* Icon column */}
                    <View style={styles.timelineIconCol}>
                      <View
                        style={[
                          styles.timelineIcon,
                          {
                            backgroundColor: isCompleted ? colors.primary : colors.muted,
                            borderColor: isCurrent ? colors.accent : 'transparent',
                            borderWidth: isCurrent ? 2 : 0,
                          },
                        ]}
                      >
                        <Ionicons
                          name={step.icon as never}
                          size={16}
                          color={isCompleted ? colors.primaryForeground : colors.mutedForeground}
                        />
                      </View>
                      {!isLast && (
                        <View
                          style={[
                            styles.timelineLine,
                            { backgroundColor: idx < currentStepIndex ? colors.primary : colors.border },
                          ]}
                        />
                      )}
                    </View>
                    {/* Content */}
                    <View style={styles.timelineContent}>
                      <Text
                        style={[
                          styles.timelineLabel,
                          { color: isCompleted ? colors.foreground : colors.mutedForeground },
                        ]}
                      >
                        {step.label}
                      </Text>
                      {eventTime && (
                        <Text style={[styles.timelineTime, { color: colors.mutedForeground }]}>
                          {eventTime}
                        </Text>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {isCancelled && (
          <View
            style={[
              styles.cancelledBanner,
              { backgroundColor: colors.destructive + '15', borderColor: colors.destructive + '40' },
            ]}
          >
            <Ionicons name="close-circle-outline" size={24} color={colors.destructive} />
            <Text style={[styles.cancelledText, { color: colors.destructive }]}>
              {order.status === 'refunded' ? 'Order Refunded' : 'Order Cancelled'}
            </Text>
          </View>
        )}

        {/* Delivery Address */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Delivery Address
          </Text>
          <Text style={[styles.addressName, { color: colors.foreground }]}>
            {order.address.fullName}
          </Text>
          <Text style={[styles.addressText, { color: colors.mutedForeground }]}>
            {order.address.line1}
            {order.address.line2 ? `, ${order.address.line2}` : ''}{'\n'}
            {order.address.city}, {order.address.state} - {order.address.pincode}
          </Text>
          <Text style={[styles.addressPhone, { color: colors.mutedForeground }]}>
            {order.address.phone}
          </Text>
        </View>

        {/* Items */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Items ({order.items.length})
          </Text>
          {order.items.map((item) => (
            <View key={item.id} style={[styles.orderItem, { borderTopColor: colors.border }]}>
              <View style={[styles.orderItemImg, { backgroundColor: colors.muted, borderRadius: 6 }]}>
                {item.productImage ? (
                  <Image source={{ uri: item.productImage }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                ) : (
                  <Ionicons name="fish-outline" size={20} color={colors.mutedForeground} />
                )}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.itemName, { color: colors.foreground }]} numberOfLines={2}>
                  {item.productName}
                </Text>
                <Text style={[styles.itemMeta, { color: colors.mutedForeground }]}>
                  {item.cut} · {item.weight} · x{item.quantity}
                </Text>
              </View>
              <Text style={[styles.itemPrice, { color: colors.foreground }]}>
                ₹{item.totalPrice.toFixed(0)}
              </Text>
            </View>
          ))}
        </View>

        {/* Price Summary */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Price Details</Text>
          <View style={styles.priceRows}>
            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>Subtotal</Text>
              <Text style={[styles.priceValue, { color: colors.foreground }]}>
                ₹{order.subtotal.toFixed(0)}
              </Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>Delivery</Text>
              <Text style={[styles.priceValue, { color: colors.foreground }]}>
                {order.deliveryCharge === 0 ? 'Free' : `₹${order.deliveryCharge.toFixed(0)}`}
              </Text>
            </View>
            {order.packingCharge > 0 && (
              <View style={styles.priceRow}>
                <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>Packing</Text>
                <Text style={[styles.priceValue, { color: colors.foreground }]}>
                  ₹{order.packingCharge.toFixed(0)}
                </Text>
              </View>
            )}
            {order.discount > 0 && (
              <View style={styles.priceRow}>
                <Text style={[{ color: '#16a34a', fontSize: 14 }]}>Discount</Text>
                <Text style={[{ color: '#16a34a', fontSize: 14, fontWeight: '600' as const }]}>
                  -₹{order.discount.toFixed(0)}
                </Text>
              </View>
            )}
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.priceRow}>
              <Text style={[styles.totalLabel, { color: colors.foreground }]}>Total Paid</Text>
              <Text style={[styles.totalValue, { color: colors.primary }]}>
                ₹{order.total.toFixed(0)}
              </Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>
                Payment Method
              </Text>
              <Text style={[styles.priceValue, { color: colors.foreground, textTransform: 'uppercase' as const }]}>
                {order.paymentMethod}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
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
  header: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700' as const },
  headerDate: { fontSize: 12, marginTop: 2 },
  scrollContent: { padding: 16, gap: 12 },
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700' as const },
  timeline: { gap: 0 },
  timelineStep: {
    flexDirection: 'row' as const,
    gap: 12,
  },
  timelineIconCol: { alignItems: 'center' as const, width: 32 },
  timelineIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  timelineLine: { width: 2, flex: 1, minHeight: 20, marginVertical: 2 },
  timelineContent: { flex: 1, paddingBottom: 20, paddingTop: 6, gap: 2 },
  timelineLabel: { fontSize: 14, fontWeight: '500' as const },
  timelineTime: { fontSize: 12 },
  cancelledBanner: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 16,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 10,
  },
  cancelledText: { fontSize: 16, fontWeight: '600' as const },
  addressName: { fontSize: 15, fontWeight: '600' as const },
  addressText: { fontSize: 13, lineHeight: 20 },
  addressPhone: { fontSize: 13 },
  orderItem: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  orderItemImg: {
    width: 48,
    height: 48,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    overflow: 'hidden',
  },
  itemName: { fontSize: 13, fontWeight: '500' as const, lineHeight: 18 },
  itemMeta: { fontSize: 11 },
  itemPrice: { fontSize: 14, fontWeight: '600' as const },
  priceRows: { gap: 10 },
  priceRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
  priceLabel: { fontSize: 14 },
  priceValue: { fontSize: 14, fontWeight: '500' as const },
  divider: { height: 1, marginVertical: 4 },
  totalLabel: { fontSize: 16, fontWeight: '700' as const },
  totalValue: { fontSize: 20, fontWeight: '700' as const },
});
