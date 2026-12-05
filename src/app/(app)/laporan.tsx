import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState, Header, Screen, T, Tap } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import { rupiah } from '@/lib/format';
import { useStore } from '@/lib/store';

const PERIODS = [
  { id: 'hari', label: 'Hari Ini', days: 1 },
  { id: 'minggu', label: '7 Hari', days: 7 },
  { id: 'semua', label: 'Semua', days: 0 },
] as const;

export default function LaporanScreen() {
  const insets = useSafeAreaInsets();
  const { transactions } = useStore();
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>(PERIODS[0]);

  const report = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (period.days - 1));
    const list = period.days ? transactions.filter((t) => new Date(t.createdAt) >= start) : transactions;
    const total = list.reduce((sum, t) => sum + t.total, 0);
    const qris = list.reduce((sum, t) => (t.method === 'qris' ? sum + t.total : sum), 0);
    const sold = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const trx of list)
      for (const item of trx.items) {
        const entry = sold.get(item.productId) ?? { name: item.name, qty: 0, revenue: 0 };
        entry.qty += item.qty;
        entry.revenue += item.qty * item.price;
        sold.set(item.productId, entry);
      }
    const top = [...sold.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);
    return { count: list.length, total, qris, tunai: total - qris, top };
  }, [transactions, period]);

  const tunaiShare = report.total ? (report.tunai / report.total) * 100 : 0;
  const maxQty = report.top[0]?.qty ?? 1;

  return (
    <Screen>
      <Header title="Laporan" />
      <View style={styles.periods} accessibilityRole="tablist">
        {PERIODS.map((p) => {
          const active = p.id === period.id;
          return (
            <Tap
              key={p.id}
              onPress={() => setPeriod(p)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Periode ${p.label}`}
              style={[styles.period, active && styles.periodActive]}>
              <T variant="label" color={active ? '#FFFFFF' : colors.text}>
                {p.label}
              </T>
            </Tap>
          );
        })}
      </View>
      {report.count === 0 ? (
        <EmptyState
          icon="chart-box-outline"
          title="Belum ada penjualan"
          text={`Tidak ada transaksi pada periode ${period.label.toLowerCase()}.`}
        />
      ) : (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]}>
          <View style={styles.hero}>
            <T variant="small" color="#FFFFFF">
              Total Penjualan
            </T>
            <T variant="display" color="#FFFFFF">
              {rupiah(report.total)}
            </T>
            <T variant="small" color="#FFFFFF">
              {report.count} transaksi · rata-rata {rupiah(report.total / report.count)}
            </T>
          </View>

          <View style={styles.card}>
            <T variant="title" accessibilityRole="header">
              Metode Pembayaran
            </T>
            <View style={styles.split} accessibilityLabel={`Tunai ${Math.round(tunaiShare)} persen, QRIS ${Math.round(100 - tunaiShare)} persen`}>
              <View style={[styles.splitTunai, { width: `${tunaiShare}%` }]} />
            </View>
            <View style={styles.legendRow}>
              <View style={styles.legend}>
                <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                <T variant="small" color={colors.muted}>
                  Tunai
                </T>
                <T variant="label">{rupiah(report.tunai)}</T>
              </View>
              <View style={styles.legend}>
                <View style={[styles.dot, { backgroundColor: colors.accent }]} />
                <T variant="small" color={colors.muted}>
                  QRIS
                </T>
                <T variant="label">{rupiah(report.qris)}</T>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <T variant="title" accessibilityRole="header">
              Produk Terlaris
            </T>
            {report.top.map((item) => (
              <View key={item.name} style={styles.topItem}>
                <View style={styles.topHead}>
                  <T variant="label" numberOfLines={1} style={styles.flex}>
                    {item.name}
                  </T>
                  <T variant="small" color={colors.muted}>
                    {item.qty} terjual · {rupiah(item.revenue)}
                  </T>
                </View>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${(item.qty / maxQty) * 100}%` }]} />
                </View>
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
  periods: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.md },
  period: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  periodActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  content: { paddingHorizontal: space.lg, gap: space.md },
  hero: { padding: space.xl, borderRadius: radius.lg, backgroundColor: colors.primary, gap: 2 },
  card: { padding: space.lg, gap: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  split: { height: 12, borderRadius: radius.full, backgroundColor: colors.accent, overflow: 'hidden' },
  splitTunai: { height: '100%', backgroundColor: colors.primary },
  legendRow: { flexDirection: 'row', gap: space.xl },
  legend: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  dot: { width: 10, height: 10, borderRadius: radius.full },
  topItem: { gap: space.xs },
  topHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  track: { height: 6, borderRadius: radius.full, backgroundColor: colors.primarySoft },
  fill: { height: '100%', borderRadius: radius.full, backgroundColor: colors.primary },
});
