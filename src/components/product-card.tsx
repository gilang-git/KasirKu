import { useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';

import { Icon, ProductThumb, T, Tap } from '@/components/ui';
import { colors, font, panel, radius, space } from '@/constants/theme';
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
        <Icon name="plus" size={22} color={colors.onInk} />
      </Animated.View>
      {qty > 0 && (
        <View style={styles.badge} accessibilityLabel={`${qty} di keranjang`}>
          <T variant="small" color={colors.onAccent} style={styles.badgeText}>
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
      <ProductThumb product={product} size={64} />
      <T variant="title" numberOfLines={2} style={styles.name}>
        {product.name}
      </T>
      <View style={styles.footer}>
        <T variant="title" numberOfLines={1} style={styles.price}>
          {rupiah(product.price)}
        </T>
        <AddButton product={product} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, ...panel, borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  name: { minHeight: 44, marginTop: space.xs },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  price: { flex: 1, fontFamily: font.extrabold },
  add: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 5,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: font.bold, fontSize: 11, lineHeight: 14 },
});
