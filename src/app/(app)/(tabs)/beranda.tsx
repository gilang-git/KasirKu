import { useIsFocused, useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AreaChart, Donut, Legend, MiniBars } from '@/components/charts';
import { BrandSurface, Icon, IconButton, Money, Screen, T, Tap } from '@/components/ui';
import { colors, font, panel, radius, space } from '@/constants/theme';
import { CATEGORIES, type IconName } from '@/lib/catalog';
import { formatDateTime, formatTime, rupiah } from '@/lib/format';
import { dailySeries } from '@/lib/stats';
import { useStore } from '@/lib/store';

const MENU: { label: string; icon: IconName; href: Href }[] = [
  { label: 'Transaksi', icon: 'receipt-text-outline', href: '/transaksi' },
  { label: 'Produk', icon: 'package-variant-closed', href: '/produk' },
  { label: 'Laporan', icon: 'chart-box-outline', href: '/laporan' },
  { label: 'Keranjang', icon: 'cart-outline', href: '/keranjang' },
  { label: 'Pengaturan', icon: 'cog-outline', href: '/pengaturan' },
];

export default function BerandaScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, settings, transactions, cartCount } = useStore();
  const focused = useIsFocused();
  const [showActivity, setShowActivity] = useState(false);
  const recent = transactions.slice(0, 5);
  const initials = (user?.name ?? '')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  const week = useMemo(() => dailySeries(transactions, 7), [transactions]);
  const today = week[6];
  const yesterday = week[5];
  const weekTotal = week.reduce((sum, d) => sum + d.total, 0);
  const weekTunai = week.reduce((sum, d) => sum + d.tunai, 0);
  const weekCount = week.reduce((sum, d) => sum + d.count, 0);
  const tunaiShare = weekTotal ? weekTunai / weekTotal : 0;
  const change = yesterday.total ? Math.round(((today.total - yesterday.total) / yesterday.total) * 100) : null;

  return (
    <Screen>
      {focused && <StatusBar style="dark" />}
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + space.lg }]}>
        <View style={styles.topBar}>
          <BrandSurface style={styles.avatar}>
            <T variant="title" color="#FFFFFF">
              {initials}
            </T>
          </BrandSurface>
          <View style={styles.flex}>
            <T variant="small" color={colors.muted} numberOfLines={1}>
              Selamat datang di {settings.storeName},
            </T>
            <T variant="h2" numberOfLines={1} accessibilityRole="header">
              {user?.name}
            </T>
          </View>
          <IconButton icon="bell-outline" label="Aktivitas terbaru" onPress={() => setShowActivity(true)} style={styles.bell} />
        </View>

        <Tap
          onPress={() => router.push('/laporan')}
          accessibilityLabel={`Penjualan hari ini ${rupiah(today.total)}, ${today.count} transaksi. Buka laporan`}
          style={styles.hero}>
          <BrandSurface style={StyleSheet.absoluteFill} />
          <View style={styles.heroHead}>
            <T variant="label" color={colors.onInkMuted} style={styles.flex}>
              Penjualan hari ini
            </T>
            {change !== null && (
              <View style={styles.change}>
                <Icon name={change >= 0 ? 'arrow-top-right' : 'arrow-bottom-right'} size={14} color="#FFFFFF" />
                <T variant="label" color="#FFFFFF">
                  {change > 0 ? '+' : ''}
                  {change}% dari kemarin
                </T>
              </View>
            )}
          </View>
          <View style={styles.heroBody}>
            <Money value={today.total} size="xl" color="#FFFFFF" style={styles.flex} />
            <MiniBars values={week.map((d) => d.total)} color="#FFFFFF" height={44} />
          </View>
        </Tap>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <T variant="label" color={colors.muted}>
              Transaksi hari ini
            </T>
            <View style={styles.statBody}>
              <T variant="h1">{today.count}</T>
              <MiniBars values={week.map((d) => d.count)} />
            </View>
          </View>
          <View style={styles.stat}>
            <T variant="label" color={colors.muted}>
              Tunai, 7 hari
            </T>
            <View style={styles.statBody}>
              <T variant="h1">{weekTotal ? `${Math.round(tunaiShare * 100)}%` : '-'}</T>
              <Donut
                share={tunaiShare}
                size={52}
                empty={weekTotal === 0}
                label={weekTotal ? `Tunai ${Math.round(tunaiShare * 100)} persen, QRIS ${Math.round((1 - tunaiShare) * 100)} persen` : 'Belum ada data'}
              />
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={styles.flex}>
              <T variant="title" accessibilityRole="header">
                Penjualan 7 hari
              </T>
              <Legend
                items={[
                  { name: 'Tunai', color: colors.primary },
                  { name: 'QRIS', color: colors.accent },
                ]}
              />
            </View>
            <View style={styles.figure}>
              <T variant="small" color={colors.muted}>
                Total
              </T>
              <T variant="h2">{rupiah(weekTotal)}</T>
            </View>
            <View style={styles.figure}>
              <T variant="small" color={colors.muted}>
                Transaksi
              </T>
              <T variant="h2">{weekCount}</T>
            </View>
          </View>
          {weekTotal === 0 ? (
            <T color={colors.muted} style={styles.chartEmpty}>
              Belum ada penjualan dalam 7 hari terakhir. Grafik muncul setelah transaksi pertama.
            </T>
          ) : (
            <AreaChart
              labels={week.map((d) => d.label)}
              series={[
                { name: 'Tunai', color: colors.primary, values: week.map((d) => d.tunai) },
                { name: 'QRIS', color: colors.accent, values: week.map((d) => d.qris) },
              ]}
            />
          )}
        </View>

        <View style={styles.menu}>
          {MENU.map((item) => (
            <Tap key={item.label} onPress={() => router.push(item.href)} accessibilityLabel={item.label} style={styles.menuItem}>
              <View style={styles.menuIcon}>
                <Icon name={item.icon} size={24} color={colors.ink} />
                {item.label === 'Keranjang' && cartCount > 0 && (
                  <View style={styles.count}>
                    <T variant="small" color="#FFFFFF" style={styles.countText}>
                      {cartCount}
                    </T>
                  </View>
                )}
              </View>
              <T variant="small" numberOfLines={1} style={styles.menuLabel}>
                {item.label}
              </T>
            </Tap>
          ))}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <T variant="title" accessibilityRole="header" style={styles.flex}>
              Aktivitas terbaru
            </T>
            {recent.length > 0 && (
              <Tap onPress={() => router.push('/transaksi')} accessibilityLabel="Lihat semua transaksi" style={styles.seeAll}>
                <T variant="label" color={colors.primaryDark}>
                  Semua
                </T>
                <Icon name="chevron-right" size={18} color={colors.primaryDark} />
              </Tap>
            )}
          </View>
          {recent.length === 0 ? (
            <T color={colors.muted}>Belum ada transaksi. Pembayaran yang masuk akan muncul di sini.</T>
          ) : (
            recent.slice(0, 3).map((trx) => (
              <Tap
                key={trx.id}
                onPress={() => router.push({ pathname: '/transaksi/[id]', params: { id: trx.id } })}
                accessibilityLabel={`${trx.number}, ${rupiah(trx.total)}`}
                style={styles.recent}>
                <View style={styles.activityIcon}>
                  <Icon name={trx.method === 'qris' ? 'qrcode' : 'cash'} size={20} color={colors.primary} />
                </View>
                <View style={styles.flex}>
                  <T variant="label" numberOfLines={1}>
                    Pembayaran {trx.method === 'qris' ? 'QRIS' : 'tunai'} {rupiah(trx.total)}
                  </T>
                  <T variant="small" color={colors.muted}>
                    {trx.number}
                  </T>
                </View>
                <T variant="small" color={colors.muted}>
                  {formatTime(trx.createdAt)}
                </T>
              </Tap>
            ))
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <T variant="h2" accessibilityRole="header">
              Mulai jual dari kategori
            </T>
            <Tap onPress={() => router.push('/kategori')} accessibilityLabel="Lihat semua kategori" style={styles.seeAll}>
              <T variant="label" color={colors.primaryDark}>
                Semua
              </T>
              <Icon name="chevron-right" size={18} color={colors.primaryDark} />
            </Tap>
          </View>

          <View style={styles.grid}>
            {CATEGORIES.map((category) => (
              <Tap
                key={category.id}
                onPress={() => router.push({ pathname: '/kategori/[id]', params: { id: category.id } })}
                accessibilityLabel={`Kategori ${category.name}`}
                style={styles.tile}>
                <View style={[styles.tileIcon, { backgroundColor: category.bg }]}>
                  <Icon name={category.icon} size={22} color={category.fg} />
                </View>
                <T variant="label" numberOfLines={2} style={styles.flex}>
                  {category.name}
                </T>
              </Tap>
            ))}
          </View>
        </View>
      </ScrollView>

      <Modal visible={showActivity} transparent animationType="slide" onRequestClose={() => setShowActivity(false)} statusBarTranslucent>
        <View style={styles.sheetBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowActivity(false)} accessibilityLabel="Tutup aktivitas" />
          <View style={[styles.sheet, { paddingBottom: insets.bottom + space.lg }]}>
            <View style={styles.sheetHead}>
              <T variant="h2" accessibilityRole="header">
                Aktivitas Terbaru
              </T>
              <IconButton icon="close" label="Tutup" onPress={() => setShowActivity(false)} />
            </View>
            {recent.length === 0 ? (
              <T color={colors.muted} style={styles.sheetEmpty}>
                Belum ada transaksi. Pembayaran yang masuk akan muncul di sini.
              </T>
            ) : (
              recent.map((trx) => (
                <Tap
                  key={trx.id}
                  onPress={() => {
                    setShowActivity(false);
                    router.push({ pathname: '/transaksi/[id]', params: { id: trx.id } });
                  }}
                  accessibilityLabel={`Buka ${trx.number}, ${rupiah(trx.total)}`}
                  style={styles.activity}>
                  <View style={styles.activityIcon}>
                    <Icon name={trx.method === 'qris' ? 'qrcode' : 'cash'} size={20} color={colors.primary} />
                  </View>
                  <View style={styles.flex}>
                    <T variant="label">
                      Pembayaran {trx.method === 'qris' ? 'QRIS' : 'tunai'} {rupiah(trx.total)}
                    </T>
                    <T variant="small" color={colors.muted}>
                      {trx.number} · {formatDateTime(trx.createdAt)}
                    </T>
                  </View>
                  <Icon name="chevron-right" size={20} color={colors.muted} />
                </Tap>
              ))
            )}
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxl + space.lg, gap: space.md },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.xs },
  avatar: { width: 48, height: 48, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  bell: { borderRadius: radius.md, ...panel },
  hero: { padding: space.xl, gap: space.md, borderRadius: radius.lg, overflow: 'hidden' },
  heroHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  change: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.inkRaised,
  },
  heroBody: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  stats: { flexDirection: 'row', gap: space.md },
  stat: { flex: 1, padding: space.lg, gap: space.sm, borderRadius: radius.lg, ...panel },
  statBody: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  card: { padding: space.lg, gap: space.md, borderRadius: radius.lg, ...panel },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: space.lg },
  figure: { alignItems: 'flex-end' },
  chartEmpty: { paddingVertical: space.xl },
  menu: { flexDirection: 'row', marginHorizontal: -space.sm, marginVertical: space.xs },
  menuItem: { flex: 1, alignItems: 'center', gap: space.sm },
  menuIcon: { width: 56, height: 56, borderRadius: radius.md, ...panel, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { fontFamily: font.semibold, fontSize: 11 },
  count: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 5,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { fontFamily: font.bold, fontSize: 11, lineHeight: 14 },
  recent: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48 },
  section: { gap: space.sm, marginTop: space.xs },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  seeAll: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tile: {
    width: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 68,
    padding: space.md,
    borderRadius: radius.md,
    ...panel,
  },
  tileIcon: { width: 44, height: 44, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  sheetBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(19, 26, 53, 0.5)' },
  sheet: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
  },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginRight: -space.sm },
  sheetEmpty: { paddingVertical: space.xxl, textAlign: 'center' },
  activity: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 64, borderTopWidth: 1, borderTopColor: colors.border },
  activityIcon: { width: 40, height: 40, borderRadius: radius.sm, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
});
