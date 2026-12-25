import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AreaChart, Donut, Legend } from '@/components/charts';
import { EmptyState, BrandSurface, Header, Money, Screen, T, Tap } from '@/components/ui';
import { colors, font, panel, radius, space } from '@/constants/theme';
import { rupiah } from '@/lib/format';
import { dailySeries } from '@/lib/stats';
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

  const week = useMemo(() => dailySeries(transactions, 7), [transactions]);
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
            <BrandSurface style={StyleSheet.absoluteFill} />
            <T variant="label" color={colors.onInkMuted}>
              Total penjualan
            </T>
            <Money value={report.total} size="xl" color="#FFFFFF" />
            <View style={styles.stats}>
              <View style={styles.stat}>
                <T variant="h2" color="#FFFFFF">
                  {report.count}
                </T>
                <T variant="small" color={colors.onInkMuted}>
                  transaksi
                </T>
              </View>
              <View style={styles.stat}>
                <T variant="h2" color="#FFFFFF" numberOfLines={1}>
                  {rupiah(report.total / report.count)}
                </T>
                <T variant="small" color={colors.onInkMuted}>
                  rata-rata per transaksi
                </T>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.chartHead}>
              <T variant="h2" accessibilityRole="header" style={styles.flex}>
                Tren 7 hari
              </T>
              <Legend
                items={[
                  { name: 'Tunai', color: colors.primary },
                  { name: 'QRIS', color: colors.accent },
                ]}
              />
            </View>
            <AreaChart
              labels={week.map((d) => d.label)}
              series={[
                { name: 'Tunai', color: colors.primary, values: week.map((d) => d.tunai) },
                { name: 'QRIS', color: colors.accent, values: week.map((d) => d.qris) },
              ]}
            />
          </View>

          <View style={styles.card}>
            <T variant="h2" accessibilityRole="header">
              Metode Pembayaran
            </T>
            <View style={styles.legendRow}>
              <Donut
                share={tunaiShare / 100}
                size={84}
                label={`Tunai ${Math.round(tunaiShare)} persen, QRIS ${Math.round(100 - tunaiShare)} persen`}
              />
              <View style={styles.legend}>
                <View style={styles.legendHead}>
                  <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                  <T variant="small" color={colors.muted}>
                    Tunai
                  </T>
                </View>
                <T variant="title">{rupiah(report.tunai)}</T>
              </View>
              <View style={styles.legend}>
                <View style={styles.legendHead}>
                  <View style={[styles.dot, { backgroundColor: colors.accent }]} />
                  <T variant="small" color={colors.muted}>
                    QRIS
                  </T>
                </View>
                <T variant="title">{rupiah(report.qris)}</T>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <T variant="h2" accessibilityRole="header">
              Produk Terlaris
            </T>
            {report.top.map((item, i) => (
              <View key={item.name} style={styles.topItem}>
                <T style={styles.rank} color={i === 0 ? colors.primary : colors.subtle}>
                  {i + 1}
                </T>
                <View style={styles.topBody}>
                  <View style={styles.topHead}>
                    <T variant="title" numberOfLines={1} style={styles.flex}>
                      {item.name}
                    </T>
                    <T variant="label">{item.qty} terjual</T>
                  </View>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${(item.qty / maxQty) * 100}%` }]} />
                  </View>
                  <T variant="small" color={colors.muted}>
                    {rupiah(item.revenue)}
                  </T>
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
  periods: {
    flexDirection: 'row',
    gap: space.xs,
    marginHorizontal: space.lg,
    marginBottom: space.md,
    padding: space.xs,
    borderRadius: radius.md,
    ...panel,
  },
  period: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
  periodActive: { backgroundColor: colors.ink },
  content: { paddingHorizontal: space.lg, gap: space.md },
  hero: { padding: space.xl, borderRadius: radius.lg, overflow: 'hidden', gap: space.xs },
  stats: { flexDirection: 'row', gap: space.sm, marginTop: space.lg },
  stat: { flex: 1, padding: space.md, borderRadius: radius.md, backgroundColor: colors.inkRaised, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.35)' },
  card: { padding: space.lg, gap: space.lg, borderRadius: radius.lg, ...panel },
  chartHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: space.xl },
  legend: { flex: 1, gap: 2 },
  legendHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  dot: { width: 10, height: 10, borderRadius: radius.full },
  topItem: { flexDirection: 'row', gap: space.md },
  rank: { width: 26, fontFamily: font.extrabold, fontSize: 28, lineHeight: 32 },
  topBody: { flex: 1, gap: space.xs },
  topHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  track: { height: 8, borderRadius: radius.full, backgroundColor: colors.surfaceSoft },
  fill: { height: '100%', borderRadius: radius.full, backgroundColor: colors.primary },
});
