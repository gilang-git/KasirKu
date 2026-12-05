import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Platform, BackHandler, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TransactionSummary } from '@/components/transaction-summary';
import { Button, EmptyState, Icon, Screen, T } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import { rupiah } from '@/lib/format';
import { goHome } from '@/lib/nav';
import { useStore } from '@/lib/store';
import { useReduceMotion } from '@/lib/use-reduce-motion';

const RAYS = [-62, -28, 28, 62].map((deg, i) => ({ deg, color: i % 2 ? colors.primary : colors.accent }));

export default function SuksesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { transactions } = useStore();
  const reduceMotion = useReduceMotion();
  const transaction = transactions.find((t) => t.id === id);
  const pop = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (reduceMotion) return pop.setValue(1);
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 120, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [pop, reduceMotion]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goHome(router);
      return true;
    });
    return () => sub.remove();
  }, [router]);

  if (!transaction)
    return (
      <Screen style={{ paddingTop: insets.top }}>
        <EmptyState
          icon="receipt-text-outline"
          title="Transaksi tidak ditemukan"
          text="Data transaksi ini sudah tidak ada di perangkat."
          action={<Button label="Kembali ke Beranda" onPress={() => goHome(router)} />}
        />
      </Screen>
    );

  return (
    <Screen>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 48 }]}>
        <View style={styles.burst}>
          {RAYS.map((ray) => (
            <Animated.View
              key={ray.deg}
              style={[styles.ray, { backgroundColor: ray.color, opacity: pop, transform: [{ rotate: `${ray.deg}deg` }, { translateY: -58 }] }]}
            />
          ))}
          <Animated.View style={[styles.check, { transform: [{ scale: pop }] }]}>
            <Icon name="check" size={44} color="#FFFFFF" />
          </Animated.View>
        </View>
        <View style={styles.headline} accessibilityLiveRegion="polite">
          <T variant="h2" accessibilityRole="header">
            Transaksi Berhasil!
          </T>
          <T variant="display">{rupiah(transaction.total)}</T>
        </View>
        <TransactionSummary transaction={transaction} />
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + space.lg }]}>
        <Button label="Kembali ke Beranda" onPress={() => goHome(router)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, alignItems: 'center', paddingHorizontal: space.lg, paddingBottom: space.lg, gap: space.xl },
  burst: { width: 150, height: 110, alignItems: 'center', justifyContent: 'flex-end' },
  ray: { position: 'absolute', bottom: 34, width: 5, height: 14, borderRadius: radius.full },
  check: { width: 76, height: 76, borderRadius: radius.full, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  headline: { alignItems: 'center', gap: space.xs },
  footer: { paddingHorizontal: space.lg, paddingTop: space.md },
});
