import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button, ConfirmDialog, Icon, Screen, Slab, T, Tap } from '@/components/ui';
import { colors, panel, radius, space } from '@/constants/theme';
import type { IconName } from '@/lib/catalog';
import { useStore } from '@/lib/store';

const LINKS: { label: string; icon: IconName; href: Href }[] = [
  { label: 'Laporan Penjualan', icon: 'chart-box-outline', href: '/laporan' },
  { label: 'Pengaturan Toko', icon: 'cog-outline', href: '/pengaturan' },
];

const ADMIN_LINK: { label: string; icon: IconName; href: Href } = {
  label: 'Menu Admin',
  icon: 'shield-crown-outline',
  href: '/admin',
};

export default function AkunScreen() {
  const router = useRouter();
  const { user, settings, logout } = useStore();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const links = user?.role === 'admin' ? [ADMIN_LINK, ...LINKS] : LINKS;
  const initials = (user?.name ?? '')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Slab style={styles.slab}>
          <View style={styles.avatar}>
            <T variant="h1" color="#FFFFFF">
              {initials}
            </T>
          </View>
          <View>
            <T variant="h1" color="#FFFFFF" accessibilityRole="header" numberOfLines={2}>
              {user?.name}
            </T>
            <T color={colors.onInkMuted} numberOfLines={1}>
              {user?.username} · {user?.role === 'admin' ? 'Admin' : 'Kasir'}
            </T>
            <T variant="small" color={colors.onInkMuted} numberOfLines={1}>
              {settings.storeName}
            </T>
          </View>
        </Slab>

        <View style={styles.body}>
          <View style={styles.card}>
            {links.map((link, i) => (
              <Tap key={link.label} onPress={() => router.push(link.href)} accessibilityLabel={link.label} style={[styles.link, i > 0 && styles.divider]}>
                <Icon name={link.icon} size={24} color={colors.ink} />
                <T variant="title" style={styles.flex}>
                  {link.label}
                </T>
                <Icon name="chevron-right" size={22} color={colors.muted} />
              </Tap>
            ))}
          </View>

          <Button label="Keluar" icon="logout" variant="danger" onPress={() => setConfirmLogout(true)} />
        </View>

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
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: space.xxl + space.lg, gap: space.xl },
  slab: { gap: space.lg, paddingBottom: space.xxl },
  avatar: { width: 72, height: 72, borderRadius: radius.lg, backgroundColor: colors.inkRaised, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.35)', alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: space.lg, gap: space.lg },
  card: { borderRadius: radius.md, ...panel },
  link: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 64, paddingHorizontal: space.lg },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
});
