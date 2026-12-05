import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, EmptyState, Icon, T, Tap } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import { dayLabel, formatTime, rupiah } from '@/lib/format';
import { useStore, type Transaction } from '@/lib/store';

export default function TransaksiScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { transactions } = useStore();

  const sections = useMemo(() => {
    const groups: { title: string; total: number; data: Transaction[] }[] = [];
    for (const trx of transactions) {
      const title = dayLabel(trx.createdAt);
      const last = groups[groups.length - 1];
      if (last?.title === title) {
        last.data.push(trx);
        last.total += trx.total;
      } else groups.push({ title, total: trx.total, data: [trx] });
    }
    return groups;
  }, [transactions]);

  return (
    <View style={styles.root}>
      <View style={[styles.head, { paddingTop: insets.top + space.md }]}>
        <T variant="h1" accessibilityRole="header">
          Transaksi
        </T>
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(t) => t.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="receipt-text-outline"
            title="Belum ada transaksi"
            text="Transaksi yang selesai dibayar akan tercatat di sini."
            action={<Button label="Buat Transaksi" icon="plus" onPress={() => router.push('/kategori')} />}
          />
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHead}>
            <T variant="label" color={colors.muted}>
              {section.title}
            </T>
            <T variant="label" color={colors.muted}>
              {rupiah(section.total)}
            </T>
          </View>
        )}
        renderItem={({ item }) => (
          <Tap
            onPress={() => router.push({ pathname: '/transaksi/[id]', params: { id: item.id } })}
            accessibilityLabel={`${item.number}, ${rupiah(item.total)}, ${item.method === 'qris' ? 'QRIS' : 'Tunai'}`}
            style={styles.row}>
            <View style={styles.rowIcon}>
              <Icon name={item.method === 'qris' ? 'qrcode' : 'cash'} size={22} color={colors.primary} />
            </View>
            <View style={styles.flex}>
              <T variant="label">{item.number}</T>
              <T variant="small" color={colors.muted}>
                {formatTime(item.createdAt)} · {item.method === 'qris' ? 'QRIS' : 'Tunai'} ·{' '}
                {item.items.reduce((n, i) => n + i.qty, 0)} barang
              </T>
            </View>
            <T variant="title">{rupiah(item.total)}</T>
          </Tap>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1, backgroundColor: colors.bg },
  head: { paddingHorizontal: space.lg, paddingBottom: space.sm },
  list: { flexGrow: 1, paddingHorizontal: space.lg, paddingBottom: space.xl },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: space.lg, paddingBottom: space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    marginBottom: space.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  rowIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
