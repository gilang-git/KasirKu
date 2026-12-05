import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TransactionSummary } from '@/components/transaction-summary';
import { EmptyState, Header, Screen, T } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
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
            <T variant="small" color={colors.muted}>
              Total Dibayar
            </T>
            <T variant="h1">{rupiah(transaction.total)}</T>
            {!!transaction.cashier && (
              <T variant="small" color={colors.muted}>
                Kasir: {transaction.cashier}
              </T>
            )}
          </View>
          <TransactionSummary transaction={transaction} />
          <View style={styles.card}>
            <T variant="title" accessibilityRole="header">
              Barang
            </T>
            {transaction.items.map((item) => (
              <View key={item.productId} style={styles.item}>
                <View style={styles.flex}>
                  <T variant="label">{item.name}</T>
                  <T variant="small" color={colors.muted}>
                    {item.qty} x {rupiah(item.price)}
                  </T>
                </View>
                <T variant="label">{rupiah(item.qty * item.price)}</T>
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
  total: { padding: space.lg, borderRadius: radius.md, backgroundColor: colors.primaryTint, borderWidth: 1, borderColor: colors.border },
  card: { padding: space.lg, gap: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
