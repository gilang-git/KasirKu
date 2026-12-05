import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartBar } from '@/components/cart-bar';
import { ProductCard } from '@/components/product-card';
import { Button, EmptyState, Field, Header, Screen } from '@/components/ui';
import { space } from '@/constants/theme';
import { categoryById } from '@/lib/catalog';
import { useStore } from '@/lib/store';

export default function KategoriProdukScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { products, cartCount } = useStore();
  const [query, setQuery] = useState('');
  const category = categoryById(id);

  const inCategory = useMemo(() => products.filter((p) => p.categoryId === category.id), [products, category.id]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? inCategory.filter((p) => p.name.toLowerCase().includes(q)) : inCategory;
  }, [inCategory, query]);

  return (
    <Screen>
      <Header title={category.name} />
      <View style={styles.search}>
        <Field icon="magnify" placeholder="Cari produk..." value={query} onChangeText={setQuery} returnKeyType="search" autoCorrect={false} />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        numColumns={2}
        keyboardShouldPersistTaps="handled"
        columnWrapperStyle={styles.columns}
        contentContainerStyle={[styles.list, { paddingBottom: (cartCount ? 0 : insets.bottom) + space.lg }]}
        ListEmptyComponent={
          <EmptyState
            icon={category.icon}
            title={inCategory.length === 0 ? 'Kategori ini masih kosong' : 'Produk tidak ditemukan'}
            text={
              inCategory.length === 0
                ? `Belum ada produk di kategori ${category.name}.`
                : `Tidak ada produk ${category.name} yang cocok dengan "${query.trim()}".`
            }
            action={
              <Button
                label="Tambah Produk"
                icon="plus"
                onPress={() => router.push({ pathname: '/produk-form', params: { kategori: category.id } })}
              />
            }
          />
        }
        renderItem={({ item, index }) => (
          <View style={[styles.cell, filtered.length % 2 === 1 && index === filtered.length - 1 && styles.cellLast]}>
            <ProductCard product={item} />
          </View>
        )}
      />
      <CartBar />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { paddingHorizontal: space.lg, paddingBottom: space.md },
  list: { flexGrow: 1, paddingHorizontal: space.lg, gap: space.md },
  columns: { gap: space.md },
  cell: { flex: 1 },
  cellLast: { maxWidth: '48.2%' },
});
