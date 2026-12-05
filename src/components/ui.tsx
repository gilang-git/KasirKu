import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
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

import { colors, font, radius, space, type, type TypeVariant } from '@/constants/theme';
import { categoryById, type IconName, type Product } from '@/lib/catalog';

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

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'light' | 'danger';
  icon?: IconName;
  trailingIcon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, variant = 'primary', icon, trailingIcon, loading, disabled, style }: ButtonProps) {
  const fg = variant === 'primary' ? '#FFFFFF' : variant === 'danger' ? colors.danger : colors.primaryDark;
  return (
    <Tap
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[styles.button, styles[`button_${variant}`], style]}>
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

export function Screen({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

export function Header({ title, right, onBack }: { title: string; right?: ReactNode; onBack?: () => void }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const goBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/beranda')));
  return (
    <View style={[styles.header, { paddingTop: insets.top + space.sm }]}>
      <IconButton icon="arrow-left" label="Kembali" onPress={goBack} />
      <T variant="h2" accessibilityRole="header" numberOfLines={1} style={styles.headerTitle}>
        {title}
      </T>
      {right ?? <View style={styles.iconButton} />}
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
    <View style={[styles.field, focused && styles.fieldFocused, error && styles.fieldError, style]}>
      {icon && <MaterialCommunityIcons name={icon} size={20} color={colors.muted} />}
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
        <MaterialCommunityIcons name={icon} size={30} color={colors.primary} />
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
  const box = { width: size, height: size, borderRadius: radius.sm };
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
      <T variant="label" style={styles.stepperQty} accessibilityLabel={`Jumlah ${qty}`}>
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
  pressed: { opacity: 0.72, transform: [{ scale: 0.98 }] },
  focused: { outlineColor: colors.accent, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 2 },
  disabled: { opacity: 0.5 },
  screen: { flex: 1, backgroundColor: colors.bg },
  button: {
    minHeight: 52,
    borderRadius: radius.md,
    paddingHorizontal: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  button_primary: { backgroundColor: colors.primary },
  button_outline: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.primary },
  button_light: { backgroundColor: '#FFFFFF' },
  button_danger: { backgroundColor: colors.dangerSoft },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.sm,
    paddingBottom: space.sm,
    backgroundColor: colors.bg,
  },
  headerTitle: { flex: 1 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 52,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  fieldFocused: { borderColor: colors.primary, borderWidth: 1.5 },
  fieldError: { borderColor: colors.danger },
  fieldInput: { flex: 1, minHeight: 50, fontFamily: font.regular, fontSize: 15, color: colors.text },
  fieldInputWeb: { outlineStyle: 'none' } as object,
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xxl, gap: space.sm },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.sm,
  },
  emptyAction: { marginTop: space.md, alignSelf: 'stretch' },
  thumb: { alignItems: 'center', justifyContent: 'center' },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  stepperButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  stepperQty: { minWidth: 28, textAlign: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(11, 15, 13, 0.55)', alignItems: 'center', justifyContent: 'center', padding: space.xxl },
  dialog: { width: '100%', maxWidth: 380, backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.xl, gap: space.sm },
  dialogActions: { flexDirection: 'row', gap: space.md, marginTop: space.md },
  viewer: { flex: 1, backgroundColor: colors.camera },
  viewerClose: { position: 'absolute', left: space.sm, backgroundColor: 'rgba(0,0,0,0.45)' },
});
