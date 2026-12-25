import { Tabs, useRouter } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

import { BrandSurface, Icon, T, Tap } from '@/components/ui';
import { colors, font, radius, space } from '@/constants/theme';
import type { IconName } from '@/lib/catalog';
import { useStore } from '@/lib/store';

const TAB_ICONS: Record<string, { icon: IconName; active: IconName }> = {
  beranda: { icon: 'home-outline', active: 'home' },
  produk: { icon: 'package-variant-closed', active: 'package-variant-closed' },
  transaksi: { icon: 'receipt-text-outline', active: 'receipt-text' },
  akun: { icon: 'account-outline', active: 'account' },
};

function TabBar({ state, descriptors, navigateToTab, insets }: BottomTabBarProps) {
  const router = useRouter();
  const { saveFailed } = useStore();

  const tabs = state.routes.map((route, index) => {
    const focused = state.index === index;
    const label = descriptors[route.key].options.title ?? route.name;
    const icons = TAB_ICONS[route.name];
    const tint = focused ? colors.primary : colors.muted;
    return (
      <Tap
        key={route.key}
        onPress={() => navigateToTab(route.key)}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: focused }}
        style={styles.tab}>
        <Icon name={focused ? icons.active : icons.icon} size={24} color={tint} />
        <T variant="small" color={tint} style={focused && styles.tabLabelActive}>
          {label}
        </T>
      </Tap>
    );
  });

  return (
    <View>
      {saveFailed && (
        <View style={styles.saveBanner} accessibilityRole="alert">
          <Icon name="alert-circle-outline" size={18} color={colors.danger} />
          <T variant="small" color={colors.danger} style={styles.flex}>
            Perubahan terakhir gagal disimpan ke perangkat. Periksa sisa penyimpanan.
          </T>
        </View>
      )}
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, space.sm) }]}>
        {tabs.slice(0, 2)}
        <View style={styles.fabSlot}>
          <Tap onPress={() => router.push('/kategori')} accessibilityLabel="Transaksi baru" style={styles.fab}>
            <BrandSurface style={StyleSheet.absoluteFill} />
            <Icon name="plus" size={32} color="#FFFFFF" />
          </Tap>
        </View>
        {tabs.slice(2)}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}>
        <Tabs.Screen name="beranda" options={{ title: 'Beranda' }} />
        <Tabs.Screen name="produk" options={{ title: 'Produk' }} />
        <Tabs.Screen name="transaksi" options={{ title: 'Transaksi' }} />
        <Tabs.Screen name="akun" options={{ title: 'Akun' }} />
      </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: space.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabLabelActive: { fontFamily: font.bold },
  fabSlot: { flex: 1, alignItems: 'center' },
  fab: {
    width: 64,
    height: 64,
    marginTop: -34,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.ink,
    borderWidth: 4,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    backgroundColor: colors.dangerSoft,
  },
});
