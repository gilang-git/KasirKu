import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TransactionSummary } from '@/components/transaction-summary';
import { EmptyState, BrandSurface, Header, Money, Screen, T } from '@/components/ui';
import { colors, panel, radius, space } from '@/constants/theme';
import { rupiah } from '@/lib/format';
import { useStore } from '@/lib/store';

export default function TransaksiDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { transactions } = useStore();
  const transaction = transactions.find((t) => t.id === id);

  return (
    <Screen>
      <Header title="Detail Transaksi" />
      {!transaction ? (
        <EmptyState icon="receipt-text-outline" title="Transaksi tidak ditemukan" text="Data transaksi ini sudah dihapus dari perangkat." />
      ) : (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]}>
          <View style={styles.total}>
            <BrandSurface style={StyleSheet.absoluteFill} />
            <T variant="label" color={colors.onInkMuted}>
              Total dibayar
            </T>
            <Money value={transaction.total} size="xl" color="#FFFFFF" />
            {!!transaction.cashier && (
              <T variant="small" color={colors.onInkMuted}>
                Kasir: {transaction.cashier}
              </T>
            )}
          </View>
          <TransactionSummary transaction={transaction} />
          <View style={styles.card}>
            <T variant="h2" accessibilityRole="header">
              Barang
            </T>
            {transaction.items.map((item) => (
              <View key={item.productId} style={styles.item}>
                <View style={styles.flex}>
                  <T variant="title">{item.name}</T>
                  <T variant="small" color={colors.muted}>
                    {item.qty} x {rupiah(item.price)}
                  </T>
                </View>
                <T variant="title">{rupiah(item.qty * item.price)}</T>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: space.lg, gap: space.md },
  total: { padding: space.xl, gap: space.xs, borderRadius: radius.lg, overflow: 'hidden' },
  card: { padding: space.lg, gap: space.md, borderRadius: radius.md, ...panel },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
