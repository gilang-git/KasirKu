import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PhotoViewer, T, Tap } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import { formatDateTime } from '@/lib/format';
import type { Transaction } from '@/lib/store';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <T variant="small" color={colors.muted}>
        {label}
      </T>
      <T variant="label">{value}</T>
    </View>
  );
}

export function TransactionSummary({ transaction }: { transaction: Transaction }) {
  const [viewing, setViewing] = useState(false);
  return (
    <View style={styles.card}>
      <Row label="Metode Pembayaran" value={transaction.method === 'qris' ? 'QRIS' : 'Tunai'} />
      <Row label="Tanggal" value={formatDateTime(transaction.createdAt)} />
      <Row label="No. Transaksi" value={transaction.number} />
      {transaction.proofUri && (
        <View style={styles.proof}>
          <T variant="small" color={colors.muted}>
            Bukti Pembayaran
          </T>
          <View style={styles.proofRow}>
            <Image source={{ uri: transaction.proofUri }} style={styles.thumb} contentFit="cover" accessibilityLabel="Foto bukti pembayaran" />
            <Tap onPress={() => setViewing(true)} accessibilityLabel="Lihat foto bukti pembayaran" style={styles.view}>
              <T variant="label" color={colors.primaryDark}>
                Lihat Foto
              </T>
            </Tap>
          </View>
          <PhotoViewer uri={viewing ? transaction.proofUri : null} onClose={() => setViewing(false)} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    padding: space.lg,
    gap: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.md },
  proof: { gap: space.sm, paddingTop: space.md, borderTopWidth: 1, borderTopColor: colors.border },
  proofRow: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  thumb: { width: 56, height: 72, borderRadius: radius.sm, backgroundColor: colors.border },
  view: {
    minHeight: 44,
    paddingHorizontal: space.lg,
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
