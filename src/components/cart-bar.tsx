import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandSurface, Icon, T, Tap } from '@/components/ui';
import { colors, font, radius, space } from '@/constants/theme';
import { rupiah } from '@/lib/format';
import { useStore } from '@/lib/store';
import { useReduceMotion } from '@/lib/use-reduce-motion';

export function CartBar({ withInset = true }: { withInset?: boolean }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cartCount, cartTotal } = useStore();
  const reduceMotion = useReduceMotion();
  const visible = cartCount > 0;
  const slide = useState(() => new Animated.Value(visible ? 1 : 0))[0];

  useEffect(() => {
    if (reduceMotion) return slide.setValue(visible ? 1 : 0);
    Animated.timing(slide, { toValue: visible ? 1 : 0, duration: 180, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [visible, reduceMotion, slide]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.wrap,
        { paddingBottom: withInset ? insets.bottom + space.md : space.xxl },
        { opacity: slide, transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] },
      ]}>
      <Tap
        onPress={() => router.push('/keranjang')}
        accessibilityLabel={`Lihat keranjang, ${cartCount} barang, total ${rupiah(cartTotal)}`}
        style={styles.bar}>
        <BrandSurface style={StyleSheet.absoluteFill} />
        <View style={styles.count}>
          <T variant="title" color={colors.ink} style={styles.countText}>
            {cartCount}
          </T>
        </View>
        <View style={styles.flex}>
          <T variant="small" color={colors.onInkMuted}>
            barang di keranjang
          </T>
          <T variant="h2" color="#FFFFFF" numberOfLines={1}>
            {rupiah(cartTotal)}
          </T>
        </View>
        <T variant="title" color="#FFFFFF">
          Keranjang
        </T>
        <Icon name="arrow-right" size={20} color="#FFFFFF" />
      </Tap>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { paddingHorizontal: space.lg, paddingTop: space.sm },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 68,
    paddingLeft: space.md,
    paddingRight: space.lg,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.ink,
  },
  count: {
    minWidth: 44,
    height: 44,
    paddingHorizontal: space.sm,
    marginRight: space.xs,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { fontFamily: font.extrabold, fontSize: 18 },
});
