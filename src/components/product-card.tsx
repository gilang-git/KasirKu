import { useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';

import { Icon, ProductThumb, T, Tap } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import type { Product } from '@/lib/catalog';
import { rupiah } from '@/lib/format';
import { useStore } from '@/lib/store';
import { useReduceMotion } from '@/lib/use-reduce-motion';

export function AddButton({ product }: { product: Product }) {
  const { addToCart, qtyInCart } = useStore();
  const reduceMotion = useReduceMotion();
  const scale = useState(() => new Animated.Value(1))[0];
  const qty = qtyInCart(product.id);

  function add() {
    addToCart(product.id);
    if (reduceMotion) return;
    scale.setValue(0.8);
    Animated.spring(scale, { toValue: 1, friction: 4, tension: 220, useNativeDriver: Platform.OS !== 'web' }).start();
  }

  return (
    <Tap onPress={add} accessibilityLabel={`Tambah ${product.name} ke keranjang`} hitSlop={10}>
      <Animated.View style={[styles.add, { transform: [{ scale }] }]}>
        <Icon name="plus" size={20} color="#FFFFFF" />
      </Animated.View>
      {qty > 0 && (
        <View style={styles.badge} accessibilityLabel={`${qty} di keranjang`}>
          <T variant="small" color={colors.text} style={styles.badgeText}>
            {qty}
          </T>
        </View>
      )}
    </Tap>
  );
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <View style={styles.card}>
      <View style={styles.thumb}>
        <ProductThumb product={product} size={76} />
      </View>
      <T variant="label" numberOfLines={2} style={styles.name}>
        {product.name}
      </T>
      <View style={styles.footer}>
        <T variant="label" color={colors.muted}>
          {rupiah(product.price)}
        </T>
        <AddButton product={product} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: space.xs,
  },
  thumb: { alignItems: 'center', paddingVertical: space.sm },
  name: { minHeight: 36 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  add: { width: 34, height: 34, borderRadius: radius.full, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 11, lineHeight: 14 },
});
