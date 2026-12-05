import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, IconButton, T, Tap } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import { CATEGORIES, type IconName } from '@/lib/catalog';
import { formatDateTime, rupiah } from '@/lib/format';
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
  const { user, todayTotal, transactions, cartCount } = useStore();
  const [showActivity, setShowActivity] = useState(false);
  const firstName = user?.name.split(' ')[0] ?? '';
  const recent = transactions.slice(0, 5);

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + space.md }]}>
        <View style={styles.topBar}>
          <T variant="h1" color={colors.primaryDark}>
            KasirKu
          </T>
          <IconButton icon="bell-outline" label="Aktivitas terbaru" onPress={() => setShowActivity(true)} />
        </View>

        <View>
          <T variant="h2" accessibilityRole="header">
            Halo, {firstName} 👋
          </T>
          <T variant="small" color={colors.muted}>
            Selamat berjualan hari ini!
          </T>
        </View>

        <Tap
          onPress={() => router.push('/laporan')}
          accessibilityLabel={`Total penjualan hari ini ${rupiah(todayTotal)}. Buka laporan`}
          style={styles.sales}>
          <View style={styles.flex}>
            <T variant="small" color="#FFFFFF">
              Total Penjualan Hari Ini
            </T>
            <T variant="h1" color="#FFFFFF">
              {rupiah(todayTotal)}
            </T>
          </View>
          <Icon name="chart-bar" size={34} color="#FFFFFF" />
        </Tap>

        <View style={styles.grid}>
          {MENU.map((item) => (
            <Tap key={item.label} onPress={() => router.push(item.href)} accessibilityLabel={item.label} style={styles.tile}>
              <Icon name={item.icon} size={26} color={colors.primary} />
              <T variant="small" style={styles.tileLabel}>
                {item.label}
              </T>
              {item.label === 'Keranjang' && cartCount > 0 && (
                <View style={styles.count}>
                  <T variant="small" style={styles.countText}>
                    {cartCount}
                  </T>
                </View>
              )}
            </Tap>
          ))}
        </View>

        <View style={styles.sectionHead}>
          <T variant="title" accessibilityRole="header">
            Kategori Barang
          </T>
          <Tap onPress={() => router.push('/kategori')} accessibilityLabel="Lihat semua kategori" style={styles.seeAll}>
            <T variant="label" color={colors.primary}>
              Lihat Semua
            </T>
            <Icon name="chevron-right" size={18} color={colors.primary} />
          </Tap>
        </View>

        <View style={styles.grid}>
          {CATEGORIES.map((category) => (
            <Tap
              key={category.id}
              onPress={() => router.push({ pathname: '/kategori/[id]', params: { id: category.id } })}
              accessibilityLabel={`Kategori ${category.name}`}
              style={styles.tile}>
              <View style={[styles.categoryIcon, { backgroundColor: category.bg }]}>
                <Icon name={category.icon} size={24} color={category.fg} />
              </View>
              <T variant="small" style={styles.tileLabel} numberOfLines={2}>
                {category.name}
              </T>
            </Tap>
          ))}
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
                  accessibilityLabel={`${trx.number}, ${rupiah(trx.total)}`}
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
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxl, gap: space.lg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginRight: -space.sm },
  sales: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.xl,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tile: {
    width: '30.5%',
    flexGrow: 1,
    maxWidth: '31.5%',
    minHeight: 88,
    paddingVertical: space.md,
    paddingHorizontal: space.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  tileLabel: { fontFamily: 'PlusJakartaSans_600SemiBold', textAlign: 'center' },
  count: {
    position: 'absolute',
    top: space.sm,
    right: space.sm,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 11, lineHeight: 14 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.xs },
  seeAll: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  categoryIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  sheetBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(11, 15, 13, 0.55)' },
  sheet: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
  },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginRight: -space.sm },
  sheetEmpty: { paddingVertical: space.xxl, textAlign: 'center' },
  activity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 60,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
