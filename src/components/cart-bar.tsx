import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, T, Tap } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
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
        { paddingBottom: (withInset ? insets.bottom : 0) + space.md },
        { opacity: slide, transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] },
      ]}>
      <Tap
        onPress={() => router.push('/keranjang')}
        accessibilityLabel={`Lihat keranjang, ${cartCount} barang, total ${rupiah(cartTotal)}`}
        style={styles.bar}>
        <Icon name="cart-outline" size={22} color="#FFFFFF" />
        <View style={styles.flex}>
          <T variant="small" color="#FFFFFF">
            {cartCount} barang di keranjang
          </T>
          <T variant="title" color="#FFFFFF">
            {rupiah(cartTotal)}
          </T>
        </View>
        <T variant="label" color="#FFFFFF">
          Lihat Keranjang
        </T>
      </Tap>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { paddingHorizontal: space.lg, paddingTop: space.sm, backgroundColor: colors.bg },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 60,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primaryDark,
  },
});
