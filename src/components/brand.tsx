import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/constants/theme';

export function LogoMark({ size = 72, inverted }: { size?: number; inverted?: boolean }) {
  return (
    <View
      accessibilityLabel="Logo KasirKu"
      accessibilityRole="image"
      style={[
        styles.logo,
        { width: size, height: size, borderRadius: size * 0.24, backgroundColor: inverted ? 'transparent' : colors.primary },
      ]}>
      <MaterialCommunityIcons name="cash-register" size={size * (inverted ? 0.9 : 0.6)} color="#FFFFFF" />
    </View>
  );
}

const AWNING = ['#FFFFFF', '#8FA8F0', '#FFFFFF', '#8FA8F0', '#FFFFFF', '#8FA8F0', '#FFFFFF'];

function Plant({ flip }: { flip?: boolean }) {
  return (
    <View style={[styles.plant, flip && { transform: [{ scaleX: -1 }] }]}>
      <View style={[styles.leaf, styles.leafTall]} />
      <View style={[styles.leaf, styles.leafLeft]} />
      <View style={[styles.leaf, styles.leafRight]} />
      <View style={styles.pot} />
    </View>
  );
}

export function Storefront() {
  return (
    <View style={styles.scene} accessibilityLabel="Ilustrasi toko" accessibilityRole="image">
      <View style={styles.ground} />
      <Plant />
      <View style={styles.shop}>
        <View style={styles.roof} />
        <View style={styles.awning}>
          {AWNING.map((color, i) => (
            <View key={i} style={[styles.stripe, { backgroundColor: color }]} />
          ))}
        </View>
        <View style={styles.wall}>
          <View style={styles.window}>
            <MaterialCommunityIcons name="cash-register" size={34} color={colors.primarySoft} />
          </View>
          <View style={styles.door}>
            <View style={styles.doorGlass} />
          </View>
        </View>
        <View style={styles.counter} />
      </View>
      <Plant flip />
    </View>
  );
}

const styles = StyleSheet.create({
  logo: { alignItems: 'center', justifyContent: 'center' },
  scene: { width: 280, height: 190, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 6 },
  ground: { position: 'absolute', bottom: 0, left: 10, right: 10, height: 26, borderRadius: radius.full, backgroundColor: 'rgba(255, 255, 255, 0.22)' },
  shop: { width: 172, marginBottom: 10, alignItems: 'center' },
  roof: { width: 180, height: 10, borderTopLeftRadius: 6, borderTopRightRadius: 6, backgroundColor: '#1F3A94' },
  awning: { flexDirection: 'row', width: 180 },
  stripe: { flex: 1, height: 34, borderBottomLeftRadius: 13, borderBottomRightRadius: 13 },
  wall: {
    width: 164,
    height: 86,
    marginTop: -8,
    zIndex: -1,
    backgroundColor: '#F8E8B4',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  window: {
    width: 78,
    height: 54,
    marginBottom: 14,
    borderRadius: 6,
    backgroundColor: '#2F56CC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  door: { width: 40, height: 66, borderTopLeftRadius: 6, borderTopRightRadius: 6, backgroundColor: '#B98845', alignItems: 'center', paddingTop: 8 },
  doorGlass: { width: 24, height: 26, borderRadius: 4, backgroundColor: '#F8E8B4' },
  counter: { width: 180, height: 8, borderRadius: 3, backgroundColor: '#D9B56A' },
  plant: { width: 44, height: 92, marginBottom: 10, alignItems: 'center', justifyContent: 'flex-end' },
  leaf: { position: 'absolute', width: 18, borderRadius: radius.full, backgroundColor: '#8FA8F0' },
  leafTall: { height: 58, bottom: 24, backgroundColor: '#B9C6F7' },
  leafLeft: { height: 42, bottom: 20, left: 4, transform: [{ rotate: '-32deg' }] },
  leafRight: { height: 42, bottom: 20, right: 4, transform: [{ rotate: '32deg' }] },
  pot: { width: 30, height: 24, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, backgroundColor: '#F8E8B4' },
});
