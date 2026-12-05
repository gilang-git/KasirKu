import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, ConfirmDialog, Field, Header, Screen, T } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import { useStore } from '@/lib/store';

export default function PengaturanScreen() {
  const insets = useSafeAreaInsets();
  const { settings, setStoreName, transactions, clearTransactions } = useStore();
  const [name, setName] = useState(settings.storeName);
  const [saved, setSaved] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const trimmed = name.trim();

  return (
    <Screen>
      <Header title="Pengaturan" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]}>
        <View style={styles.card}>
          <T variant="title" accessibilityRole="header">
            Nama Toko
          </T>
          <Field
            icon="store-outline"
            placeholder="Nama toko"
            value={name}
            onChangeText={(v) => (setName(v), setSaved(false))}
            maxLength={40}
          />
          {saved && (
            <T variant="small" color={colors.primary} accessibilityLiveRegion="polite">
              Nama toko tersimpan.
            </T>
          )}
          <Button
            label="Simpan Nama Toko"
            disabled={!trimmed || trimmed === settings.storeName}
            onPress={() => {
              setStoreName(trimmed);
              setName(trimmed);
              setSaved(true);
            }}
          />
        </View>

        <View style={styles.card}>
          <T variant="title" accessibilityRole="header">
            Riwayat Transaksi
          </T>
          <T color={colors.muted}>
            {transactions.length === 0
              ? 'Belum ada transaksi yang tersimpan di perangkat ini.'
              : `${transactions.length} transaksi tersimpan di perangkat ini, termasuk foto bukti QRIS.`}
          </T>
          <Button
            label="Hapus Semua Transaksi"
            icon="trash-can-outline"
            variant="danger"
            disabled={transactions.length === 0}
            onPress={() => setConfirmClear(true)}
          />
        </View>
      </ScrollView>
      <ConfirmDialog
        visible={confirmClear}
        title="Hapus semua transaksi?"
        message="Riwayat, laporan, dan foto bukti pembayaran akan dihapus permanen. Produk tidak ikut terhapus."
        confirmLabel="Hapus"
        destructive
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          setConfirmClear(false);
          clearTransactions();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.lg, gap: space.md },
  card: { padding: space.lg, gap: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
});
