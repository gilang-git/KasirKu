import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient as SvgLinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { colors, font, glass, gradient, radius, space, type, type TypeVariant } from '@/constants/theme';
import { categoryById, type IconName, type Product } from '@/lib/catalog';
import { rupiah } from '@/lib/format';

export { MaterialCommunityIcons as Icon };

let keyboardNavigation = false;
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.addEventListener('keydown', (e) => e.key === 'Tab' && (keyboardNavigation = true), true);
  document.addEventListener('pointerdown', () => (keyboardNavigation = false), true);
}

export function T({
  variant = 'body',
  color = colors.text,
  style,
  ...props
}: TextProps & { variant?: TypeVariant; color?: string }) {
  return <Text {...props} style={[type[variant], { color }, style]} />;
}

const MONEY_SIZE = { md: 22, lg: 32, xl: 44 } as const;

export function Money({
  value,
  size = 'lg',
  color = colors.text,
  style,
}: {
  value: number;
  size?: keyof typeof MONEY_SIZE;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const px = MONEY_SIZE[size];
  return (
    <View style={[styles.money, style]} accessible accessibilityLabel={rupiah(value)}>
      <Text style={{ fontFamily: font.bold, fontSize: px * 0.42, lineHeight: px * 0.6, marginTop: px * 0.16, color }}>Rp</Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[styles.moneyDigits, { fontSize: px, lineHeight: px * 1.14, letterSpacing: -px * 0.03, color }]}>
        {rupiah(value).slice(3)}
      </Text>
    </View>
  );
}

export function Tap({
  style,
  children,
  disabled,
  ...props
}: Omit<PressableProps, 'style' | 'children'> & { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={6}
      disabled={disabled}
      {...props}
      style={(state) => [
        style,
        state.pressed && styles.pressed,
        keyboardNavigation && (state as { focused?: boolean }).focused && styles.focused,
        disabled && styles.disabled,
      ]}>
      {children}
    </Pressable>
  );
}

type ButtonVariant = 'primary' | 'accent' | 'outline' | 'light' | 'danger';
type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  trailingIcon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const BUTTON_FG: Record<ButtonVariant, string> = {
  primary: '#FFFFFF',
  accent: '#FFFFFF',
  outline: colors.ink,
  light: colors.ink,
  danger: colors.danger,
};

export function Button({ label, onPress, variant = 'primary', icon, trailingIcon, loading, disabled, style }: ButtonProps) {
  const fg = BUTTON_FG[variant];
  return (
    <Tap
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[styles.button, styles[`button_${variant}`], style]}>
      {variant === 'accent' && <Gradient style={StyleSheet.absoluteFill} />}
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <MaterialCommunityIcons name={icon} size={20} color={fg} />}
          <T variant="title" color={fg}>
            {label}
          </T>
          {trailingIcon && <MaterialCommunityIcons name={trailingIcon} size={20} color={fg} />}
        </>
      )}
    </Tap>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  color = colors.text,
  size = 24,
  style,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Tap onPress={onPress} accessibilityLabel={label} style={[styles.iconButton, style]}>
      <MaterialCommunityIcons name={icon} size={size} color={color} />
    </Tap>
  );
}

export function Gradient({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <LinearGradient colors={gradient.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={style}>
      {children}
    </LinearGradient>
  );
}

const BLOBS = [
  { id: 'backdrop-a', cx: 92, cy: 6, r: 62, color: '#9F86F2', opacity: 0.55 },
  { id: 'backdrop-b', cx: 0, cy: 52, r: 58, color: '#7FB0FA', opacity: 0.5 },
  { id: 'backdrop-c', cx: 100, cy: 98, r: 56, color: '#C79BF0', opacity: 0.45 },
];

function Backdrop() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" pointerEvents="none">
      <Defs>
        <SvgLinearGradient id="backdrop-base" x1="0" y1="0" x2="1" y2="1">
          {gradient.page.map((color, i) => (
            <Stop key={color} offset={i / (gradient.page.length - 1)} stopColor={color} />
          ))}
        </SvgLinearGradient>
        {BLOBS.map((blob) => (
          <RadialGradient key={blob.id} id={blob.id} cx={blob.cx} cy={blob.cy} r={blob.r} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={blob.color} stopOpacity={blob.opacity} />
            <Stop offset="1" stopColor={blob.color} stopOpacity={0} />
          </RadialGradient>
        ))}
      </Defs>
      <Rect width="100" height="100" fill="url(#backdrop-base)" />
      {BLOBS.map((blob) => (
        <Rect key={blob.id} width="100" height="100" fill={`url(#${blob.id})`} />
      ))}
    </Svg>
  );
}

export function Screen({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.screen, style]}>
      <Backdrop />
      {children}
    </View>
  );
}

export function Slab({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const insets = useSafeAreaInsets();
  return <Gradient style={[styles.slab, { paddingTop: insets.top + space.md }, style]}>{children}</Gradient>;
}

export function Header({ title, right, onBack }: { title: string; right?: ReactNode; onBack?: () => void }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const goBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/beranda')));
  return (
    <View style={[styles.header, { paddingTop: insets.top + space.sm }]}>
      <StatusBar style="dark" />
      <IconButton icon="arrow-left" label="Kembali" onPress={goBack} style={styles.back} />
      <T variant="h2" accessibilityRole="header" numberOfLines={1} style={styles.headerTitle}>
        {title}
      </T>
      {right}
    </View>
  );
}

export function Field({
  icon,
  right,
  error,
  style,
  ...props
}: TextInputProps & { icon?: IconName; right?: ReactNode; error?: boolean }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, style, focused && styles.fieldFocused, error && styles.fieldError]}>
      {icon && <MaterialCommunityIcons name={icon} size={20} color={focused ? colors.ink : colors.muted} />}
      <TextInput
        placeholderTextColor={colors.faint}
        accessibilityLabel={props.placeholder}
        {...props}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[styles.fieldInput, Platform.OS === 'web' && styles.fieldInputWeb]}
      />
      {right}
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: IconName;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <MaterialCommunityIcons name={icon} size={34} color={colors.primary} />
      </View>
      <T variant="h2" style={styles.center}>
        {title}
      </T>
      <T color={colors.muted} style={styles.center}>
        {text}
      </T>
      {action && <View style={styles.emptyAction}>{action}</View>}
    </View>
  );
}

export function ProductThumb({ product, size = 56 }: { product: Pick<Product, 'categoryId' | 'icon' | 'image' | 'name'>; size?: number }) {
  const category = categoryById(product.categoryId);
  const box = { width: size, height: size, borderRadius: size > 60 ? radius.md : radius.sm };
  if (product.image)
    return <Image source={{ uri: product.image }} style={box} contentFit="cover" accessibilityLabel={`Foto ${product.name}`} />;
  return (
    <View style={[box, styles.thumb, { backgroundColor: category.bg }]}>
      <MaterialCommunityIcons name={product.icon ?? category.icon} size={size * 0.52} color={category.fg} />
    </View>
  );
}

export function Stepper({ qty, onChange, name }: { qty: number; onChange: (qty: number) => void; name: string }) {
  return (
    <View style={styles.stepper}>
      <Tap
        onPress={() => onChange(qty - 1)}
        accessibilityLabel={qty === 1 ? `Hapus ${name} dari keranjang` : `Kurangi ${name}`}
        style={styles.stepperButton}>
        <MaterialCommunityIcons name={qty === 1 ? 'trash-can-outline' : 'minus'} size={18} color={qty === 1 ? colors.danger : colors.text} />
      </Tap>
      <T variant="title" style={styles.stepperQty} accessibilityLabel={`Jumlah ${qty}`}>
        {qty}
      </T>
      <Tap onPress={() => onChange(qty + 1)} accessibilityLabel={`Tambah ${name}`} style={styles.stepperButton}>
        <MaterialCommunityIcons name="plus" size={18} color={colors.text} />
      </Tap>
    </View>
  );
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  destructive,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityLabel="Tutup dialog" />
        <View style={styles.dialog} accessibilityRole="alert">
          <T variant="h2">{title}</T>
          <T color={colors.muted}>{message}</T>
          <View style={styles.dialogActions}>
            <Button label="Batal" variant="outline" onPress={onCancel} style={styles.flex} />
            <Button label={confirmLabel} variant={destructive ? 'danger' : 'primary'} onPress={onConfirm} style={styles.flex} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function PhotoViewer({ uri, onClose }: { uri: string | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={!!uri} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.viewer}>
        {uri && <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="contain" accessibilityLabel="Foto bukti pembayaran" />}
        <IconButton icon="close" label="Tutup foto" color="#FFFFFF" onPress={onClose} style={[styles.viewerClose, { top: insets.top + space.sm }]} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  pressed: { opacity: 0.8, transform: [{ scale: 0.97 }] },
  focused: { outlineColor: colors.accent, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 2 },
  disabled: { opacity: 0.45 },
  screen: { flex: 1, backgroundColor: colors.bg },
  money: { flexDirection: 'row', alignItems: 'flex-start', gap: 4, maxWidth: '100%' },
  moneyDigits: { flexShrink: 1, fontFamily: font.extrabold, fontVariant: ['tabular-nums'] },
  slab: {
    paddingHorizontal: space.lg,
    paddingBottom: space.xl,
    gap: space.md,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  button: {
    minHeight: 56,
    borderRadius: radius.md,
    paddingHorizontal: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    overflow: 'hidden',
  },
  button_primary: { backgroundColor: colors.ink },
  button_accent: { backgroundColor: colors.ink },
  button_outline: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.ink },
  button_light: { backgroundColor: '#FFFFFF' },
  button_danger: { backgroundColor: colors.dangerSoft },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
  },
  back: { borderRadius: radius.md, ...glass },
  headerTitle: { flex: 1 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 56,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.glassBorder,
    backgroundColor: colors.surface,
  },
  fieldFocused: { borderColor: colors.ink },
  fieldError: { borderColor: colors.danger },
  fieldInput: { flex: 1, minHeight: 52, fontFamily: font.medium, fontSize: 15, color: colors.text },
  fieldInputWeb: { outlineStyle: 'none' } as object,
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xxl, gap: space.sm },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: radius.lg,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.md,
  },
  emptyAction: { marginTop: space.lg, alignSelf: 'stretch' },
  thumb: { alignItems: 'center', justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.sm, backgroundColor: colors.fill },
  stepperButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  stepperQty: { minWidth: 28, textAlign: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(19, 26, 53, 0.5)', alignItems: 'center', justifyContent: 'center', padding: space.xl },
  dialog: { width: '100%', maxWidth: 380, backgroundColor: colors.sheet, borderRadius: radius.lg, padding: space.xl, gap: space.sm },
  dialogActions: { flexDirection: 'row', gap: space.md, marginTop: space.lg },
  viewer: { flex: 1, backgroundColor: colors.camera },
  viewerClose: { position: 'absolute', left: space.sm, backgroundColor: 'rgba(0,0,0,0.45)' },
});
