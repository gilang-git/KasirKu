import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, Platform, BackHandler, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TransactionSummary } from '@/components/transaction-summary';
import { Button, EmptyState, BrandSurface, Icon, Money, Screen, T } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import { goHome } from '@/lib/nav';
import { useStore } from '@/lib/store';
import { useReduceMotion } from '@/lib/use-reduce-motion';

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
        <StatusBar style="dark" />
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
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.slab, { paddingTop: insets.top + space.xxl }]}>
          <BrandSurface style={StyleSheet.absoluteFill} />
          <Animated.View style={[styles.check, { transform: [{ scale: pop }] }]}>
            <Icon name="check-bold" size={34} color={colors.primary} />
          </Animated.View>
          <View style={styles.headline} accessibilityLiveRegion="polite">
            <T variant="h2" color="#FFFFFF" accessibilityRole="header">
              Pembayaran diterima
            </T>
            <Money value={transaction.total} size="xl" color="#FFFFFF" />
          </View>
        </View>
        <View style={styles.summary}>
          <TransactionSummary transaction={transaction} />
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + space.lg }]}>
        <Button label="Kembali ke Beranda" onPress={() => goHome(router)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingBottom: space.lg, gap: space.lg },
  slab: {
    paddingHorizontal: space.xl,
    paddingBottom: space.xxl,
    gap: space.xl,
    overflow: 'hidden',
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  check: { width: 64, height: 64, borderRadius: radius.lg, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  headline: { gap: space.xs },
  summary: { paddingHorizontal: space.lg },
  footer: { paddingHorizontal: space.lg, paddingTop: space.md },
});
