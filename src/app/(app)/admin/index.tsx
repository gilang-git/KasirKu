import { useRouter, type Href } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AdminGuard } from '@/components/admin-guard';
import { BrandSurface, Header, Icon, Screen, T, Tap } from '@/components/ui';
import { colors, panel, radius, space } from '@/constants/theme';
import type { IconName } from '@/lib/catalog';
import { rupiah } from '@/lib/format';
import { useStore } from '@/lib/store';

type MenuItem = { label: string; description: string; icon: IconName; href: Href };

const SECTIONS: { title: string; items: MenuItem[] }[] = [
  {
    title: 'Kelola Toko',
    items: [
      {
        label: 'Manajemen Pengguna',
        description: 'Tambah kasir dan atur peran pengguna',
        icon: 'account-group-outline',
        href: '/admin/pengguna',
      },
      {
        label: 'Kelola Produk',
        description: 'Tambah, ubah, dan hapus barang dagangan',
        icon: 'package-variant-closed',
        href: '/produk',
      },
      {
        label: 'Riwayat Transaksi',
        description: 'Lihat semua transaksi yang tercatat',
        icon: 'receipt-text-outline',
        href: '/transaksi',
      },
    ],
  },
  {
    title: 'Laporan & Pengaturan',
    items: [
      {
        label: 'Laporan Penjualan',
        description: 'Pantau omzet, metode bayar, dan produk terlaris',
        icon: 'chart-box-outline',
        href: '/laporan',
      },
      {
        label: 'Pengaturan Toko',
        description: 'Ubah nama toko dan hapus riwayat transaksi',
        icon: 'cog-outline',
        href: '/pengaturan',
      },
    ],
  },
  {
    title: 'Data & Keamanan',
    items: [
      {
        label: 'Backup & Restore',
        description: 'Cadangkan dan pulihkan data toko lewat JSON',
        icon: 'database-outline',
        href: '/admin/backup',
      },
    ],
  },
];

function AdminHome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, settings, products, transactions, todayTotal } = useStore();

  return (
    <Screen>
      <Header title="Menu Admin" />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xxl }]}>
        <View style={styles.hero}>
          <BrandSurface style={StyleSheet.absoluteFill} />
          <View style={styles.heroHead}>
            <View style={styles.shield}>
              <Icon name="shield-crown-outline" size={24} color="#FFFFFF" />
            </View>
            <View style={styles.flex}>
              <T variant="small" color={colors.onInkMuted}>
                Masuk sebagai administrator
              </T>
              <T variant="h2" color="#FFFFFF" numberOfLines={1}>
                {user?.name}
              </T>
            </View>
          </View>
          <T variant="label" color={colors.onInkMuted} numberOfLines={1}>
            {settings.storeName}
          </T>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <T variant="h2" color="#FFFFFF">
                {products.length}
              </T>
              <T variant="small" color={colors.onInkMuted}>
                produk
              </T>
            </View>
            <View style={styles.stat}>
              <T variant="h2" color="#FFFFFF">
                {transactions.length}
              </T>
              <T variant="small" color={colors.onInkMuted}>
                transaksi
              </T>
            </View>
            <View style={[styles.stat, styles.statWide]}>
              <T variant="title" color="#FFFFFF" numberOfLines={1} adjustsFontSizeToFit>
                {rupiah(todayTotal)}
              </T>
              <T variant="small" color={colors.onInkMuted}>
                penjualan hari ini
              </T>
            </View>
          </View>
        </View>

        {SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <T variant="h2" accessibilityRole="header">
              {section.title}
            </T>
            <View style={styles.card}>
              {section.items.map((item, index) => (
                <Tap
                  key={item.label}
                  onPress={() => router.push(item.href)}
                  accessibilityLabel={item.label}
                  style={[styles.row, index > 0 && styles.divider]}>
                  <View style={styles.rowIcon}>
                    <Icon name={item.icon} size={24} color={colors.ink} />
                  </View>
                  <View style={styles.flex}>
                    <T variant="title">{item.label}</T>
                    <T variant="small" color={colors.muted}>
                      {item.description}
                    </T>
                  </View>
                  <Icon name="chevron-right" size={22} color={colors.muted} />
                </Tap>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

export default function AdminScreen() {
  return (
    <AdminGuard>
      <AdminHome />
    </AdminGuard>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: space.lg, gap: space.xl },
  hero: { padding: space.xl, borderRadius: radius.lg, overflow: 'hidden', gap: space.sm },
  heroHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  shield: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.inkRaised,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: { flexDirection: 'row', gap: space.sm, marginTop: space.md },
  stat: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.inkRaised,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  statWide: { flex: 1, minWidth: 0 },
  section: { gap: space.sm },
  card: { borderRadius: radius.lg, overflow: 'hidden', ...panel },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 72, paddingHorizontal: space.lg, paddingVertical: space.md },
  rowIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
});
