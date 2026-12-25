import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LogoMark, Storefront } from '@/components/brand';
import { Button, BrandSurface, T } from '@/components/ui';
import { colors, font, space } from '@/constants/theme';
import { useStore } from '@/lib/store';

export default function SplashScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { ready, user } = useStore();

  return (
    <View style={[styles.root, { paddingTop: insets.top + space.xxl, paddingBottom: insets.bottom + space.xxl }]}>
      <BrandSurface style={StyleSheet.absoluteFill} />
      <StatusBar style="light" />
      <View style={styles.brand}>
        <LogoMark size={56} inverted />
        <T variant="display" color="#FFFFFF" accessibilityRole="header" style={styles.wordmark}>
          KasirKu
        </T>
        <T variant="title" color="#FFFFFF">
          Kasir praktis, usaha makin lancar.
        </T>
      </View>
      <View style={styles.scene}>
        <Storefront />
      </View>
      {ready ? (
        <Button label="Mulai" variant="light" trailingIcon="arrow-right" onPress={() => router.replace(user ? '/beranda' : '/login')} />
      ) : (
        <View style={styles.loading} accessibilityLabel="Menyiapkan data toko">
          <ActivityIndicator color="#FFFFFF" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primary, paddingHorizontal: space.xl },
  brand: { gap: space.sm },
  wordmark: { fontFamily: font.extrabold, fontSize: 56, lineHeight: 64, letterSpacing: -2 },
  scene: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loading: { height: 56, justifyContent: 'center' },
});
