import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, ConfirmDialog, Icon, T, Tap } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import type { IconName } from '@/lib/catalog';
import { useStore } from '@/lib/store';

const LINKS: { label: string; icon: IconName; href: Href }[] = [
  { label: 'Laporan Penjualan', icon: 'chart-box-outline', href: '/laporan' },
  { label: 'Pengaturan Toko', icon: 'cog-outline', href: '/pengaturan' },
];

export default function AkunScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, settings, logout } = useStore();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const initials = (user?.name ?? '')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <ScrollView style={styles.root} contentContainerStyle={[styles.content, { paddingTop: insets.top + space.md }]}>
      <T variant="h1" accessibilityRole="header">
        Akun
      </T>
      <View style={styles.profile}>
        <View style={styles.avatar}>
          <T variant="h2" color="#FFFFFF">
            {initials}
          </T>
        </View>
        <View style={styles.flex}>
          <T variant="title">{user?.name}</T>
          <T variant="small" color={colors.muted}>
            {user?.username} · {settings.storeName}
          </T>
        </View>
      </View>

      <View style={styles.card}>
        {LINKS.map((link, i) => (
          <Tap key={link.label} onPress={() => router.push(link.href)} accessibilityLabel={link.label} style={[styles.link, i > 0 && styles.divider]}>
            <Icon name={link.icon} size={22} color={colors.primary} />
            <T variant="bodyMedium" style={styles.flex}>
              {link.label}
            </T>
            <Icon name="chevron-right" size={22} color={colors.muted} />
          </Tap>
        ))}
      </View>

      <Button label="Keluar" icon="logout" variant="danger" onPress={() => setConfirmLogout(true)} />

      <ConfirmDialog
        visible={confirmLogout}
        title="Keluar dari akun?"
        message="Data produk dan transaksi tetap tersimpan di perangkat ini."
        confirmLabel="Keluar"
        destructive
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          logout();
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxl, gap: space.lg },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.primarySoft,
  },
  avatar: { width: 56, height: 56, borderRadius: radius.full, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  link: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 56, paddingHorizontal: space.lg },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
});
