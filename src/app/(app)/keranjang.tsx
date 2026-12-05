import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, ConfirmDialog, EmptyState, Header, Money, ProductThumb, Screen, Stepper, T, Tap } from '@/components/ui';
import { colors, glass, radius, space } from '@/constants/theme';
import { rupiah } from '@/lib/format';
import { useStore } from '@/lib/store';

export default function KeranjangScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cartLines, cartTotal, cartCount, setQty, clearCart } = useStore();
  const [confirmClear, setConfirmClear] = useState(false);
  const empty = cartLines.length === 0;

  return (
    <Screen>
      <Header
        title="Keranjang"
        right={
          empty ? undefined : (
            <Tap onPress={() => setConfirmClear(true)} accessibilityLabel="Hapus semua isi keranjang" style={styles.clear}>
              <T variant="label" color={colors.danger}>
                Hapus Semua
              </T>
            </Tap>
          )
        }
      />
      <FlatList
        data={cartLines}
        keyExtractor={(l) => l.product.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="cart-outline"
            title="Keranjang masih kosong"
            text="Pilih barang dari daftar kategori untuk memulai transaksi."
            action={<Button label="Pilih Barang" onPress={() => router.replace('/kategori')} />}
          />
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <ProductThumb product={item.product} size={56} />
            <View style={styles.info}>
              <T variant="title" numberOfLines={1}>
                {item.product.name}
              </T>
              <T variant="small" color={colors.muted}>
                {rupiah(item.product.price)} per barang
              </T>
              <View style={styles.rowBottom}>
                <Stepper qty={item.qty} name={item.product.name} onChange={(qty) => setQty(item.product.id, qty)} />
                <T variant="title">{rupiah(item.subtotal)}</T>
              </View>
            </View>
          </View>
        )}
      />
      {!empty && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + space.lg }]}>
          <View style={styles.total}>
            <T variant="label" color={colors.muted}>
              Total {cartCount} barang
            </T>
            <Money value={cartTotal} size="lg" />
          </View>
          <Button label="Lanjut ke Pembayaran" variant="accent" trailingIcon="arrow-right" onPress={() => router.push('/pembayaran')} />
        </View>
      )}
      <ConfirmDialog
        visible={confirmClear}
        title="Kosongkan keranjang?"
        message="Semua barang di keranjang akan dihapus."
        confirmLabel="Hapus Semua"
        destructive
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          setConfirmClear(false);
          clearCart();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  clear: { minHeight: 44, justifyContent: 'center', paddingHorizontal: space.sm },
  list: { flexGrow: 1, paddingHorizontal: space.lg, paddingBottom: space.lg, gap: space.sm },
  row: { flexDirection: 'row', gap: space.md, padding: space.md, borderRadius: radius.md, ...glass },
  info: { flex: 1, gap: 2 },
  rowBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.sm },
  footer: {
    paddingHorizontal: space.lg,
    paddingTop: space.xl,
    gap: space.lg,
    backgroundColor: colors.sheet,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.glassBorder,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  total: { gap: space.xs },
});
