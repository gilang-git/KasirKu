import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LogoMark, Storefront } from '@/components/brand';
import { Button, T } from '@/components/ui';
import { colors, space } from '@/constants/theme';
import { useStore } from '@/lib/store';

export default function SplashScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { ready, user } = useStore();

  return (
    <View style={[styles.root, { paddingTop: insets.top + 56, paddingBottom: insets.bottom + space.xxl }]}>
      <StatusBar style="light" />
      <View style={styles.brand}>
        <LogoMark size={84} inverted />
        <T variant="display" color="#FFFFFF" accessibilityRole="header">
          KasirKu
        </T>
        <T variant="bodyMedium" color="#FFFFFF">
          Kasir Praktis, Usaha Makin Lancar
        </T>
      </View>
      <Storefront />
      {ready ? (
        <Button
          label="Mulai"
          variant="light"
          trailingIcon="arrow-right"
          onPress={() => router.replace(user ? '/beranda' : '/login')}
          style={styles.cta}
        />
      ) : (
        <View style={styles.loading} accessibilityLabel="Menyiapkan data toko">
          <ActivityIndicator color="#FFFFFF" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.xxl },
  brand: { alignItems: 'center', gap: space.xs },
  cta: { alignSelf: 'stretch' },
  loading: { height: 52, justifyContent: 'center' },
});
