import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { Order } from '@workspace/api-client-react';

interface Props {
  order: Order;
  onPress: () => void;
}

const STATUS_LABELS: Record<string, string> = {
  placed: 'Placed',
  confirmed: 'Confirmed',
  cleaning: 'Cleaning',
  packing: 'Packing',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

export function OrderCard({ order, onPress }: Props) {
  const colors = useColors();
  const statusLabel = STATUS_LABELS[order.status] ?? order.status;
  const date = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const statusColor =
    order.status === 'delivered' ? '#16a34a'
    : order.status === 'cancelled' || order.status === 'refunded' ? colors.destructive
    : order.status === 'out_for_delivery' ? '#059669'
    : colors.accent;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.orderId, { color: colors.foreground }]}>Order #{order.id}</Text>
          <Text style={[styles.date, { color: colors.mutedForeground }]}>{date}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + '22' }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
        </View>
      </View>
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
      <View style={styles.footer}>
        <Text style={[styles.itemsText, { color: colors.mutedForeground }]}>
          {order.items.length} item{order.items.length !== 1 ? 's' : ''}
        </Text>
        <View style={styles.totalRow}>
          <Text style={[styles.total, { color: colors.foreground }]}>
            ₹{order.total.toFixed(0)}
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  header: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'flex-start' as const,
  },
  orderId: {
    fontSize: 14,
    fontWeight: '600' as const,
  },
  date: {
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
  divider: {
    height: 1,
  },
  footer: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
  itemsText: {
    fontSize: 13,
  },
  totalRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 2,
  },
  total: {
    fontSize: 16,
    fontWeight: '700' as const,
  },
});
