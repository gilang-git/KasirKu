import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, EmptyState, Header, Icon, Screen, T, Tap } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import type { IconName } from '@/lib/catalog';
import { rupiah } from '@/lib/format';
import { useStore, type PaymentMethod } from '@/lib/store';

const METHODS: { id: PaymentMethod; name: string; hint: string; icon: IconName }[] = [
  { id: 'tunai', name: 'Tunai', hint: 'Bayar langsung dengan uang cash', icon: 'cash' },
  { id: 'qris', name: 'QRIS', hint: 'Scan QRIS dan lampirkan bukti pembayaran', icon: 'qrcode' },
];

export default function PembayaranScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cartLines, cartTotal, checkout } = useStore();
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
          <T variant="small" color={colors.muted}>
            Total Belanja
          </T>
          <T variant="h1">{rupiah(cartTotal)}</T>
        </View>
        <T variant="title" accessibilityRole="header">
          Pilih Metode Pembayaran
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
                <View style={[styles.radio, selected && styles.radioSelected]}>{selected && <View style={styles.radioDot} />}</View>
                <View style={styles.methodIcon}>
                  <Icon name={m.icon} size={26} color={colors.primary} />
                </View>
                <View style={styles.flex}>
                  <T variant="title">{m.name}</T>
                  <T variant="small" color={colors.muted}>
                    {m.hint}
                  </T>
                </View>
              </Tap>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + space.lg }]}>
        <Button label={method === 'qris' ? 'Lanjut, Foto Bukti QRIS' : 'Lanjut'} onPress={next} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: space.lg, paddingBottom: space.lg, gap: space.lg },
  total: { padding: space.lg, borderRadius: radius.md, backgroundColor: colors.primaryTint, borderWidth: 1, borderColor: colors.border },
  methods: { gap: space.md },
  method: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 84,
    padding: space.lg,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  methodSelected: { borderColor: colors.primary },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.faint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: radius.full, backgroundColor: colors.primary },
  methodIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { paddingHorizontal: space.lg, paddingTop: space.md },
});
