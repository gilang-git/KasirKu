import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, ConfirmDialog, EmptyState, Field, Header, Icon, ProductThumb, Screen, T, Tap } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import { CATEGORIES } from '@/lib/catalog';
import { parsePrice, rupiah } from '@/lib/format';
import { pickImageFromLibrary } from '@/lib/pick-image';
import { persistPhoto, removePhoto } from '@/lib/proof-storage';
import { useStore } from '@/lib/store';

export default function ProdukFormScreen() {
  const { id, kategori } = useLocalSearchParams<{ id?: string; kategori?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { products, saveProduct, deleteProduct } = useStore();
  const existing = id ? products.find((p) => p.id === id) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [price, setPrice] = useState(existing ? String(existing.price) : '');
  const [categoryId, setCategoryId] = useState(existing?.categoryId ?? kategori ?? CATEGORIES[0].id);
  const [image, setImage] = useState(existing?.image);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [closing, setClosing] = useState(false);

  if (id && !existing)
    return (
      <Screen>
        <Header title="Ubah Produk" />
        {!closing && <EmptyState icon="package-variant-closed" title="Produk tidak ditemukan" text="Produk ini sudah dihapus." />}
      </Screen>
    );

  async function pickPhoto() {
    setError('');
    try {
      const uri = await pickImageFromLibrary();
      if (uri) setImage(await persistPhoto(uri, 'produk'));
    } catch {
      setError('Foto tidak bisa dibuka. Coba pilih foto lain.');
    }
  }

  function submit() {
    const priceValue = parsePrice(price);
    if (!name.trim()) return setError('Isi nama produk dulu.');
    if (priceValue <= 0) return setError('Isi harga jual lebih dari Rp 0.');
    if (existing?.image && existing.image !== image) removePhoto(existing.image);
    saveProduct({ id: existing?.id, name: name.trim(), price: priceValue, categoryId, icon: existing?.icon, image });
    router.back();
  }

  return (
    <Screen>
      <Header title={existing ? 'Ubah Produk' : 'Tambah Produk'} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <View style={styles.photoRow}>
            <ProductThumb product={{ name: name || 'produk', categoryId, icon: existing?.icon, image }} size={72} />
            <View style={styles.photoActions}>
              <Tap onPress={pickPhoto} accessibilityLabel={image ? 'Ganti foto produk' : 'Pilih foto produk'} style={styles.photoButton}>
                <Icon name="image-plus-outline" size={18} color={colors.primaryDark} />
                <T variant="label" color={colors.primaryDark}>
                  {image ? 'Ganti Foto' : 'Pilih Foto'}
                </T>
              </Tap>
              {image && (
                <Tap onPress={() => setImage(undefined)} accessibilityLabel="Hapus foto produk" style={styles.photoButton}>
                  <T variant="label" color={colors.danger}>
                    Hapus Foto
                  </T>
                </Tap>
              )}
            </View>
          </View>

          <View style={styles.group}>
            <T variant="label">Nama Produk</T>
            <Field placeholder="Contoh: Indomie Goreng" value={name} onChangeText={(v) => (setName(v), setError(''))} maxLength={40} />
          </View>

          <View style={styles.group}>
            <T variant="label">Harga Jual</T>
            <Field
              placeholder="Contoh: 2500"
              value={price}
              onChangeText={(v) => (setPrice(v.replace(/\D/g, '').slice(0, 9)), setError(''))}
              keyboardType="number-pad"
              right={price ? <T color={colors.muted}>{rupiah(parsePrice(price))}</T> : undefined}
            />
          </View>

          <View style={styles.group}>
            <T variant="label">Kategori</T>
            <View style={styles.chips} accessibilityRole="radiogroup">
              {CATEGORIES.map((c) => {
                const active = c.id === categoryId;
                return (
                  <Tap
                    key={c.id}
                    onPress={() => setCategoryId(c.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    accessibilityLabel={c.name}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Icon name={c.icon} size={18} color={active ? '#FFFFFF' : c.fg} />
                    <T variant="label" color={active ? '#FFFFFF' : colors.text}>
                      {c.name}
                    </T>
                  </Tap>
                );
              })}
            </View>
          </View>

          {!!error && (
            <T variant="small" color={colors.danger} accessibilityLiveRegion="polite">
              {error}
            </T>
          )}
        </ScrollView>
        <View style={[styles.footer, { paddingBottom: insets.bottom + space.lg }]}>
          {existing && <Button label="Hapus" icon="trash-can-outline" variant="danger" onPress={() => setConfirmDelete(true)} />}
          <Button label={existing ? 'Simpan Perubahan' : 'Simpan Produk'} onPress={submit} style={styles.flex} />
        </View>
      </KeyboardAvoidingView>
      <ConfirmDialog
        visible={confirmDelete}
        title={`Hapus ${existing?.name}?`}
        message="Produk akan hilang dari daftar dan keranjang. Riwayat transaksi lama tidak berubah."
        confirmLabel="Hapus"
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          setClosing(true);
          if (existing) {
            removePhoto(existing.image);
            deleteProduct(existing.id);
          }
          router.back();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: space.lg, paddingBottom: space.lg, gap: space.xl },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  photoActions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, flex: 1 },
  photoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: 44,
    paddingHorizontal: space.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  group: { gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: 44,
    paddingHorizontal: space.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  footer: { flexDirection: 'row', gap: space.md, paddingHorizontal: space.lg, paddingTop: space.md },
});
