import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartBar } from '@/components/cart-bar';
import { Header, Icon, Screen, T, Tap } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import { CATEGORIES } from '@/lib/catalog';
import { useStore } from '@/lib/store';

export default function KategoriScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cartCount } = useStore();

  return (
    <Screen>
      <Header title="Kategori" />
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: (cartCount ? 0 : insets.bottom) + space.lg }]}>
        {CATEGORIES.map((category) => (
          <Tap
            key={category.id}
            onPress={() => router.push({ pathname: '/kategori/[id]', params: { id: category.id } })}
            accessibilityLabel={`${category.name}. ${category.hint}`}
            style={styles.row}>
            <View style={[styles.icon, { backgroundColor: category.bg }]}>
              <Icon name={category.icon} size={28} color={category.fg} />
            </View>
            <View style={styles.flex}>
              <T variant="title">{category.name}</T>
              <T variant="small" color={colors.muted}>
                {category.hint}
              </T>
            </View>
            <Icon name="chevron-right" size={22} color={colors.muted} />
          </Tap>
        ))}
      </ScrollView>
      <CartBar />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingHorizontal: space.lg, paddingTop: space.xs, gap: space.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  icon: { width: 52, height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
