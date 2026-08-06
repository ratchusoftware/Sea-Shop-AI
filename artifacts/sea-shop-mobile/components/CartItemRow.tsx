import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { CartItem } from '@workspace/api-client-react';

interface Props {
  item: CartItem;
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
  isUpdating?: boolean;
}

export function CartItemRow({ item, onUpdateQuantity, onRemove, isUpdating }: Props) {
  const colors = useColors();

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <View
        style={[
          styles.imageBox,
          { backgroundColor: colors.muted, borderRadius: colors.radius - 2 },
        ]}
      >
        {item.productImage ? (
          <Image source={{ uri: item.productImage }} style={styles.image} contentFit="cover" />
        ) : (
          <Ionicons name="fish-outline" size={24} color={colors.mutedForeground} />
        )}
      </View>
      <View style={styles.details}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={2}>
          {item.productName}
        </Text>
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>
          {item.cut} · {item.weight}
        </Text>
        <Text style={[styles.price, { color: colors.primary }]}>
          ₹{item.totalPrice.toFixed(0)}
        </Text>
      </View>
      <View style={styles.qtyControls}>
        <TouchableOpacity
          style={[styles.qtyBtn, { borderColor: colors.border }]}
          onPress={() => {
            if (item.quantity > 1) onUpdateQuantity(item.id, item.quantity - 1);
            else onRemove(item.id);
          }}
          disabled={isUpdating}
          activeOpacity={0.7}
        >
          <Ionicons
            name={item.quantity === 1 ? 'trash-outline' : 'remove'}
            size={15}
            color={item.quantity === 1 ? colors.destructive : colors.foreground}
          />
        </TouchableOpacity>
        <View style={styles.qtyDisplay}>
          {isUpdating ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Text style={[styles.qtyText, { color: colors.foreground }]}>{item.quantity}</Text>
          )}
        </View>
        <TouchableOpacity
          style={[styles.qtyBtn, { borderColor: colors.border }]}
          onPress={() => onUpdateQuantity(item.id, item.quantity + 1)}
          disabled={isUpdating}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={15} color={colors.foreground} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    padding: 12,
    borderWidth: 1,
    gap: 12,
  },
  imageBox: {
    width: 64,
    height: 64,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  details: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: 13,
    fontWeight: '600' as const,
    lineHeight: 18,
  },
  meta: {
    fontSize: 11,
  },
  price: {
    fontSize: 14,
    fontWeight: '700' as const,
  },
  qtyControls: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 6,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  qtyDisplay: {
    width: 28,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  qtyText: {
    fontSize: 14,
    fontWeight: '600' as const,
  },
});
