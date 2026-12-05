import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LogoMark } from '@/components/brand';
import { T } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';

export function AuthShell({ subtitle, children }: { subtitle: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <View style={[styles.wave, styles.waveTop]} />
      <View style={[styles.wave, styles.waveBottomBack]} />
      <View style={[styles.wave, styles.waveBottom]} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, { paddingTop: insets.top + 64, paddingBottom: insets.bottom + space.xxl }]}>
          <View style={styles.brand}>
            <LogoMark size={76} />
            <T variant="display" color={colors.primary} accessibilityRole="header">
              KasirKu
            </T>
            <T color={colors.muted}>{subtitle}</T>
          </View>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1, backgroundColor: colors.surface, overflow: 'hidden' },
  wave: { position: 'absolute', borderRadius: radius.full, backgroundColor: colors.primarySoft },
  waveTop: { width: 420, height: 420, top: -290, left: -170 },
  waveBottomBack: { width: 720, height: 720, bottom: -570, right: -280, backgroundColor: colors.primaryTint },
  waveBottom: { width: 620, height: 620, bottom: -520, left: -300 },
  content: { flexGrow: 1, paddingHorizontal: space.xxl, gap: space.xxl },
  brand: { alignItems: 'center', gap: space.xs },
});
