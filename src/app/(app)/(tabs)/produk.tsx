import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';

import { CartBar } from '@/components/cart-bar';
import { AddButton } from '@/components/product-card';
import { Button, EmptyState, Field, Icon, ProductThumb, Screen, Slab, T, Tap } from '@/components/ui';
import { colors, glass, radius, space } from '@/constants/theme';
import { CATEGORIES, categoryById } from '@/lib/catalog';
import { rupiah } from '@/lib/format';
import { useStore } from '@/lib/store';

export default function ProdukScreen() {
  const router = useRouter();
  const { products } = useStore();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => (!categoryId || p.categoryId === categoryId) && (!q || p.name.toLowerCase().includes(q)));
  }, [products, query, categoryId]);

  const addProduct = () => router.push({ pathname: '/produk-form', params: categoryId ? { kategori: categoryId } : {} });

  return (
    <Screen>
      <Slab>
        <View style={styles.titleRow}>
          <View style={styles.flex}>
            <T variant="h1" color="#FFFFFF" accessibilityRole="header">
              Produk
            </T>
            <T variant="small" color={colors.onInkMuted}>
              {products.length} barang dagangan
            </T>
          </View>
          <Tap onPress={addProduct} accessibilityLabel="Tambah produk baru" style={styles.addNew}>
            <Icon name="plus" size={20} color={colors.ink} />
            <T variant="title" color={colors.ink}>
              Tambah
            </T>
          </Tap>
        </View>
        <Field icon="magnify" placeholder="Cari produk..." value={query} onChangeText={setQuery} returnKeyType="search" autoCorrect={false} style={styles.search} />
      </Slab>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {[{ id: null, name: 'Semua' }, ...CATEGORIES].map((c) => {
            const active = categoryId === c.id;
            return (
              <Tap
                key={c.id ?? 'semua'}
                onPress={() => setCategoryId(c.id)}
                accessibilityLabel={`Filter ${c.name}`}
                accessibilityState={{ selected: active }}
                style={[styles.chip, active && styles.chipActive]}>
                <T variant="label" color={active ? '#FFFFFF' : colors.text}>
                  {c.name}
                </T>
              </Tap>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.gap} />}
        ListEmptyComponent={
          <EmptyState
            icon="package-variant-closed"
            title={products.length === 0 ? 'Belum ada produk' : 'Produk tidak ditemukan'}
            text={products.length === 0 ? 'Tambahkan barang dagangan Anda untuk mulai berjualan.' : 'Coba kata kunci lain atau ganti kategori.'}
            action={<Button label="Tambah Produk" icon="plus" onPress={addProduct} />}
          />
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Tap
              onPress={() => router.push({ pathname: '/produk-form', params: { id: item.id } })}
              accessibilityLabel={`Ubah ${item.name}, ${rupiah(item.price)}`}
              style={styles.rowMain}>
              <ProductThumb product={item} size={52} />
              <View style={styles.flex}>
                <T variant="title" numberOfLines={1}>
                  {item.name}
                </T>
                <T variant="small" color={colors.muted} numberOfLines={1}>
                  {categoryById(item.categoryId).name} · {rupiah(item.price)}
                </T>
              </View>
              <Icon name="pencil-outline" size={18} color={colors.muted} />
            </Tap>
            <AddButton product={item} />
          </View>
        )}
      />
      <CartBar withInset={false} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  search: { backgroundColor: '#FFFFFF' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  addNew: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: 48,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
  },
  chips: { paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.sm },
  chip: { minHeight: 44, paddingHorizontal: space.lg, justifyContent: 'center', borderRadius: radius.full, ...glass },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  list: { flexGrow: 1, paddingHorizontal: space.lg, paddingBottom: space.xxl + space.lg },
  gap: { height: space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    paddingRight: space.lg,
    borderRadius: radius.md,
    ...glass,
  },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md },
});
