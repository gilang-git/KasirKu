import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';

import { Button, EmptyState, Icon, Screen, Slab, T, Tap } from '@/components/ui';
import { colors, glass, radius, space } from '@/constants/theme';
import { dayLabel, formatTime, rupiah } from '@/lib/format';
import { useStore, type Transaction } from '@/lib/store';

export default function TransaksiScreen() {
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
    <Screen>
      <Slab>
        <T variant="h1" color="#FFFFFF" accessibilityRole="header">
          Transaksi
        </T>
        <T variant="small" color={colors.onInkMuted}>
          {transactions.length === 0 ? 'Belum ada yang tercatat' : `${transactions.length} transaksi tercatat di perangkat ini`}
        </T>
      </Slab>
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
            action={<Button label="Buat Transaksi" icon="plus" variant="accent" onPress={() => router.push('/kategori')} />}
          />
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHead}>
            <T variant="h2" accessibilityRole="header">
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
              <T variant="title">{rupiah(item.total)}</T>
              <T variant="small" color={colors.muted} numberOfLines={1}>
                {formatTime(item.createdAt)} · {item.method === 'qris' ? 'QRIS' : 'Tunai'} ·{' '}
                {item.items.reduce((n, i) => n + i.qty, 0)} barang
              </T>
            </View>
            <T variant="small" color={colors.muted}>
              {item.number}
            </T>
          </Tap>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { flexGrow: 1, paddingHorizontal: space.lg, paddingBottom: space.xxl + space.lg },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: space.xl,
    paddingBottom: space.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    paddingRight: space.lg,
    marginBottom: space.sm,
    borderRadius: radius.md,
    ...glass,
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
