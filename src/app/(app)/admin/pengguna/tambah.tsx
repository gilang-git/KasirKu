import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AdminGuard } from '@/components/admin-guard';
import { Button, Field, Header, Icon, IconButton, Screen, T, Tap } from '@/components/ui';
import { colors, panel, radius, space } from '@/constants/theme';
import type { IconName } from '@/lib/catalog';
import { useStore, type Role } from '@/lib/store';

const ROLES: { id: Role; label: string; description: string; icon: IconName }[] = [
  { id: 'kasir', label: 'Kasir', description: 'Fokus melayani transaksi penjualan harian.', icon: 'account-outline' },
  {
    id: 'admin',
    label: 'Admin',
    description: 'Akses penuh ke menu admin, pengguna, dan backup data.',
    icon: 'shield-crown-outline',
  },
];

function TambahPenggunaForm() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addUser } = useStore();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('kasir');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!name.trim()) return setError('Isi nama pengguna dulu.');
    if (username.trim().length < 3) return setError('Nomor telepon/username minimal 3 karakter.');
    if (password.length < 6) return setError('Password minimal 6 karakter.');
    setBusy(true);
    const result = await addUser({ name, username, password, role });
    if (!result.ok) {
      setBusy(false);
      setError(result.error);
      return;
    }
    router.back();
  }

  const clear = (set: (value: string) => void) => (value: string) => {
    set(value);
    setError('');
  };

  return (
    <Screen>
      <Header title="Tambah Pengguna" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]}>
          <View style={styles.card}>
            <T variant="h2" accessibilityRole="header">
              Data Pengguna
            </T>
            <Field
              icon="account-outline"
              placeholder="Nama Lengkap"
              value={name}
              onChangeText={clear(setName)}
              autoComplete="name"
              returnKeyType="next"
              maxLength={40}
            />
            <Field
              icon="phone-outline"
              placeholder="Nomor Telepon / Username"
              value={username}
              onChangeText={clear(setUsername)}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              returnKeyType="next"
              maxLength={30}
            />
            <Field
              icon="lock-outline"
              placeholder="Password (minimal 6 karakter)"
              value={password}
              onChangeText={clear(setPassword)}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="new-password"
              returnKeyType="done"
              error={!!error}
              right={
                <IconButton
                  icon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  color={colors.muted}
                  size={20}
                  onPress={() => setShowPassword((v) => !v)}
                  style={styles.eye}
                />
              }
            />
          </View>

          <View style={styles.card}>
            <T variant="h2" accessibilityRole="header">
              Peran Pengguna
            </T>
            <View style={styles.roles} accessibilityRole="radiogroup">
              {ROLES.map((item) => {
                const active = role === item.id;
                return (
                  <Tap
                    key={item.id}
                    onPress={() => setRole(item.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    accessibilityLabel={`Peran ${item.label}`}
                    style={[styles.role, active && styles.roleActive]}>
                    <View style={[styles.roleIcon, active && styles.roleIconActive]}>
                      <Icon name={item.icon} size={20} color={active ? '#FFFFFF' : colors.ink} />
                    </View>
                    <View style={styles.flex}>
                      <T variant="title">{item.label}</T>
                      <T variant="small" color={colors.muted}>
                        {item.description}
                      </T>
                    </View>
                    <Icon name={active ? 'radiobox-marked' : 'radiobox-blank'} size={22} color={active ? colors.ink : colors.muted} />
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

          <Button label="Simpan Pengguna" icon="account-check-outline" onPress={submit} loading={busy} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

export default function TambahPenggunaScreen() {
  return (
    <AdminGuard>
      <TambahPenggunaForm />
    </AdminGuard>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: space.lg, gap: space.md },
  card: { padding: space.lg, gap: space.md, borderRadius: radius.lg, ...panel },
  eye: { marginRight: -space.md },
  roles: { gap: space.sm },
  role: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  roleActive: { borderColor: colors.ink, backgroundColor: colors.primaryTint },
  roleIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleIconActive: { backgroundColor: colors.ink },
});
