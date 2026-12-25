import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartBar } from '@/components/cart-bar';
import { Header, Icon, Screen, T, Tap } from '@/components/ui';
import { colors, panel, radius, space } from '@/constants/theme';
import { CATEGORIES } from '@/lib/catalog';
import { useStore } from '@/lib/store';

export default function KategoriScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cartCount, products } = useStore();

  return (
    <Screen>
      <Header title="Pilih Kategori" />
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: (cartCount ? 0 : insets.bottom) + space.lg }]}>
        {CATEGORIES.map((category) => {
          const count = products.filter((p) => p.categoryId === category.id).length;
          return (
            <Tap
              key={category.id}
              onPress={() => router.push({ pathname: '/kategori/[id]', params: { id: category.id } })}
              accessibilityLabel={`${category.name}, ${count} produk. ${category.hint}`}
              style={styles.row}>
              <View style={[styles.icon, { backgroundColor: category.bg }]}>
                <Icon name={category.icon} size={28} color={category.fg} />
              </View>
              <View style={styles.flex}>
                <T variant="h2">{category.name}</T>
                <T variant="small" color={colors.muted} numberOfLines={1}>
                  {category.hint}
                </T>
              </View>
              <View style={styles.count}>
                <T variant="title">{count}</T>
              </View>
            </Tap>
          );
        })}
      </ScrollView>
      <CartBar />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingHorizontal: space.lg, gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg, minHeight: 88, padding: space.lg, borderRadius: radius.lg, ...panel },
  icon: { width: 56, height: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  count: {
    minWidth: 40,
    height: 40,
    paddingHorizontal: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
