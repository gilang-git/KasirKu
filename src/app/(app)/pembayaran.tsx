import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, EmptyState, BrandSurface, Header, Icon, Money, Screen, T, Tap } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import type { IconName } from '@/lib/catalog';
import { useStore, type PaymentMethod } from '@/lib/store';

const METHODS: { id: PaymentMethod; name: string; hint: string; icon: IconName }[] = [
  { id: 'tunai', name: 'Tunai', hint: 'Bayar langsung dengan uang cash', icon: 'cash' },
  { id: 'qris', name: 'QRIS', hint: 'Scan QRIS dan lampirkan bukti pembayaran', icon: 'qrcode' },
];

export default function PembayaranScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cartLines, cartTotal, cartCount, checkout } = useStore();
  const [method, setMethod] = useState<PaymentMethod>('tunai');
  const [done, setDone] = useState(false);

  if (cartLines.length === 0)
    return (
      <Screen>
        <Header title="Pembayaran" />
        {!done && (
          <EmptyState
            icon="cart-outline"
            title="Tidak ada yang perlu dibayar"
            text="Keranjang kosong. Tambahkan barang dulu sebelum membayar."
            action={<Button label="Pilih Barang" onPress={() => router.replace('/kategori')} />}
          />
        )}
      </Screen>
    );

  function next() {
    if (method === 'qris') return router.push('/kamera');
    setDone(true);
    const trx = checkout('tunai');
    router.replace({ pathname: '/sukses', params: { id: trx.id } });
  }

  return (
    <Screen>
      <Header title="Pembayaran" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.total}>
          <BrandSurface style={StyleSheet.absoluteFill} />
          <T variant="label" color={colors.onInkMuted}>
            Total belanja, {cartCount} barang
          </T>
          <Money value={cartTotal} size="xl" color="#FFFFFF" />
        </View>
        <T variant="h2" accessibilityRole="header" style={styles.heading}>
          Bayar pakai apa?
        </T>
        <View accessibilityRole="radiogroup" style={styles.methods}>
          {METHODS.map((m) => {
            const selected = method === m.id;
            return (
              <Tap
                key={m.id}
                onPress={() => setMethod(m.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`${m.name}. ${m.hint}`}
                style={[styles.method, selected && styles.methodSelected]}>
                <View style={[styles.methodIcon, selected && styles.methodIconSelected]}>
                  <Icon name={m.icon} size={26} color={selected ? '#FFFFFF' : colors.ink} />
                </View>
                <View style={styles.flex}>
                  <T variant="title">{m.name}</T>
                  <T variant="small" color={colors.muted}>
                    {m.hint}
                  </T>
                </View>
                <View style={[styles.radio, selected && styles.radioSelected]}>
                  {selected && <Icon name="check" size={16} color="#FFFFFF" />}
                </View>
              </Tap>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + space.lg }]}>
        <Button
          label={method === 'qris' ? 'Lanjut, Foto Bukti QRIS' : 'Selesaikan Pembayaran'}
          variant="accent"
          trailingIcon={method === 'qris' ? 'camera-outline' : 'check'}
          onPress={next}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: space.lg, paddingBottom: space.lg, gap: space.md },
  total: { padding: space.xl, gap: space.xs, borderRadius: radius.lg, overflow: 'hidden' },
  heading: { marginTop: space.md },
  methods: { gap: space.sm },
  method: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 84,
    padding: space.lg,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  methodSelected: { borderColor: colors.ink },
  radio: {
    width: 26,
    height: 26,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.ink, backgroundColor: colors.ink },
  methodIcon: { width: 48, height: 48, borderRadius: radius.sm, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  methodIconSelected: { backgroundColor: colors.ink },
  footer: { paddingHorizontal: space.lg, paddingTop: space.md },
});
