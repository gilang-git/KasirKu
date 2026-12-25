import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LogoMark } from '@/components/brand';
import { BrandSurface, Screen, T } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Screen>
      <StatusBar style="light" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xxl }]}>
          <View style={[styles.slab, { paddingTop: insets.top + space.xxl }]}>
            <BrandSurface style={StyleSheet.absoluteFill} />
            <View style={styles.brand}>
              <LogoMark size={44} inverted />
              <T variant="title" color="#FFFFFF">
                KasirKu
              </T>
            </View>
            <View>
              <T variant="display" color="#FFFFFF" accessibilityRole="header">
                {title}
              </T>
              <T color={colors.onInkMuted}>{subtitle}</T>
            </View>
          </View>
          <View style={styles.form}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, gap: space.lg, justifyContent: 'center' },
  slab: {
    paddingHorizontal: space.xl,
    paddingBottom: space.xl,
    gap: space.lg,
    overflow: 'hidden',
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  form: { paddingHorizontal: space.xl },
});
