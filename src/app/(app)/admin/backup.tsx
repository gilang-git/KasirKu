import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Share, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AdminGuard } from '@/components/admin-guard';
import { Button, ConfirmDialog, Header, Icon, Screen, T } from '@/components/ui';
import { colors, font, panel, radius, space } from '@/constants/theme';
import { parseBackup, type BackupData } from '@/lib/backup';
import { useStore } from '@/lib/store';

function BackupHome() {
  const insets = useSafeAreaInsets();
  const { products, transactions, exportBackup, restoreBackup } = useStore();
  const [exportNotice, setExportNotice] = useState('');
  const [exportError, setExportError] = useState('');
  const [jsonText, setJsonText] = useState('');
  const [restoreError, setRestoreError] = useState('');
  const [restoreNotice, setRestoreNotice] = useState('');
  const [pendingBackup, setPendingBackup] = useState<BackupData | null>(null);

  async function shareBackup() {
    setExportNotice('');
    setExportError('');
    const text = JSON.stringify(exportBackup(), null, 2);
    try {
      const clipboard = (
        globalThis as { navigator?: { clipboard?: { writeText: (value: string) => Promise<void> } } }
      ).navigator?.clipboard;
      if (Platform.OS === 'web' && clipboard) {
        await clipboard.writeText(text);
        setExportNotice('Backup berhasil disalin ke clipboard. Tempel dan simpan di tempat yang aman.');
        return;
      }
      await Share.share({ title: 'Backup KasirKu', message: text });
      setExportNotice('Backup berhasil dibuat. Simpan file atau teksnya di tempat yang aman.');
    } catch {
      setExportError('Backup tidak bisa dibagikan di perangkat ini. Coba lagi.');
    }
  }

  function requestRestore() {
    setRestoreNotice('');
    setRestoreError('');
    const result = parseBackup(jsonText);
    if (!result.ok) {
      setRestoreError(result.error);
      return;
    }
    setPendingBackup(result.data);
  }

  return (
    <Screen>
      <Header title="Backup & Restore" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xxl }]}>
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <View style={styles.iconBox}>
                <Icon name="cloud-upload-outline" size={24} color={colors.ink} />
              </View>
              <View style={styles.flex}>
                <T variant="h2" accessibilityRole="header">
                  Cadangkan Data
                </T>
                <T variant="small" color={colors.muted}>
                  {products.length} produk · {transactions.length} transaksi
                </T>
              </View>
            </View>
            <T color={colors.muted}>
              Buat salinan data toko dalam format JSON, lalu bagikan atau simpan di tempat aman. Akun pengguna tidak ikut
              dicadangkan.
            </T>
            <Button label="Bagikan Backup" icon="share-variant-outline" onPress={shareBackup} />
            {!!exportNotice && (
              <View style={styles.notice} accessibilityLiveRegion="polite">
                <Icon name="check-circle-outline" size={18} color={colors.ink} />
                <T variant="small" color={colors.ink} style={styles.flex}>
                  {exportNotice}
                </T>
              </View>
            )}
            {!!exportError && (
              <View style={styles.errorBox} accessibilityLiveRegion="polite">
                <Icon name="alert-circle-outline" size={18} color={colors.danger} />
                <T variant="small" color={colors.danger} style={styles.flex}>
                  {exportError}
                </T>
              </View>
            )}
          </View>

          <View style={styles.card}>
            <View style={styles.cardHead}>
              <View style={styles.iconBox}>
                <Icon name="cloud-download-outline" size={24} color={colors.ink} />
              </View>
              <View style={styles.flex}>
                <T variant="h2" accessibilityRole="header">
                  Pulihkan Data
                </T>
                <T variant="small" color={colors.muted}>
                  Tempel isi backup berformat JSON
                </T>
              </View>
            </View>
            <T color={colors.muted}>
              Data produk, transaksi, dan pengaturan toko akan diganti dengan isi backup. Akun pengguna tidak berubah.
            </T>
            <TextInput
              multiline
              value={jsonText}
              onChangeText={(value) => {
                setJsonText(value);
                setRestoreError('');
                setRestoreNotice('');
              }}
              placeholder="Tempel isi backup JSON di sini..."
              placeholderTextColor={colors.subtle}
              accessibilityLabel="Isi backup JSON"
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              style={styles.jsonInput}
            />
            {!!restoreError && (
              <View style={styles.errorBox} accessibilityLiveRegion="polite">
                <Icon name="alert-circle-outline" size={18} color={colors.danger} />
                <T variant="small" color={colors.danger} style={styles.flex}>
                  {restoreError}
                </T>
              </View>
            )}
            {!!restoreNotice && (
              <View style={styles.notice} accessibilityLiveRegion="polite">
                <Icon name="check-circle-outline" size={18} color={colors.ink} />
                <T variant="small" color={colors.ink} style={styles.flex}>
                  {restoreNotice}
                </T>
              </View>
            )}
            <Button
              label="Pulihkan dari Backup"
              icon="backup-restore"
              variant="outline"
              disabled={!jsonText.trim()}
              onPress={requestRestore}
            />
          </View>

          <View style={styles.tip}>
            <Icon name="lightbulb-outline" size={20} color={colors.accent} />
            <T variant="small" color={colors.muted} style={styles.flex}>
              Simpan backup di tempat aman. Foto produk dan bukti QRIS hanya bisa dibuka di perangkat asal karena tersimpan
              lokal.
            </T>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={!!pendingBackup}
        title="Pulihkan data dari backup?"
        message={
          pendingBackup
            ? `${pendingBackup.products.length} produk, ${pendingBackup.transactions.length} transaksi, dan pengaturan toko "${pendingBackup.settings.storeName}" akan menggantikan data saat ini. Tindakan ini tidak bisa dibatalkan.`
            : ''
        }
        confirmLabel="Pulihkan"
        destructive
        onCancel={() => setPendingBackup(null)}
        onConfirm={() => {
          if (!pendingBackup) return;
          restoreBackup(pendingBackup);
          setPendingBackup(null);
          setJsonText('');
          setRestoreNotice('Data toko berhasil dipulihkan dari backup.');
        }}
      />
    </Screen>
  );
}

export default function BackupScreen() {
  return (
    <AdminGuard>
      <BackupHome />
    </AdminGuard>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: space.lg, gap: space.md },
  card: { padding: space.lg, gap: space.md, borderRadius: radius.lg, ...panel },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jsonInput: {
    minHeight: 150,
    padding: space.lg,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.text,
    textAlignVertical: 'top',
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.primaryTint,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.primaryTint,
  },
});
