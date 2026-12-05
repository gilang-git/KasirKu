import { Redirect, Stack } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';
import { useStore } from '@/lib/store';

export default function AppLayout() {
  const { ready, user } = useStore();

  if (!ready)
    return (
      <View style={styles.loading} accessibilityLabel="Memuat data toko">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  if (!user) return <Redirect href="/login" />;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="kamera" options={{ animation: 'slide_from_bottom', contentStyle: { backgroundColor: colors.camera } }} />
      <Stack.Screen name="sukses" options={{ animation: 'fade', gestureEnabled: false }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
});
