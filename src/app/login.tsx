import { Link, Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AuthShell } from '@/components/auth-shell';
import { Button, Field, Icon, IconButton, T, Tap } from '@/components/ui';
import { colors, font, radius, space } from '@/constants/theme';
import { useStore, type Role } from '@/lib/store';

export default function LoginScreen() {
  const router = useRouter();
  const { ready, user, login } = useStore();
  const [selectedRole, setSelectedRole] = useState<Role>('kasir');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (ready && user && !busy) return <Redirect href="/beranda" />;

  async function submit() {
    if (!username.trim() || !password) return setError('Isi nomor telepon/username dan password dulu.');
    setBusy(true);
    const result = await login(username, password, selectedRole);
    if (result.ok) return router.replace('/beranda');
    setBusy(false);
    setError(result.error);
  }

  return (
    <AuthShell title="Masuk" subtitle="Pilih jenis akun untuk melanjutkan.">
      <View style={styles.form}>
        <View style={styles.roleSelector}>
          <T variant="small" color={colors.muted}>Masuk sebagai</T>
          <View style={styles.roleOptions} accessibilityRole="radiogroup" accessibilityLabel="Jenis akun">
            <Tap
              accessibilityRole="radio"
              accessibilityLabel="Masuk sebagai User"
              aria-checked={selectedRole === 'kasir'}
              accessibilityState={{ checked: selectedRole === 'kasir' }}
              onPress={() => {
                setSelectedRole('kasir');
                setError('');
              }}
              style={[styles.roleOption, selectedRole === 'kasir' && styles.roleOptionSelected]}>
              <Icon name={selectedRole === 'kasir' ? 'check-circle' : 'circle-outline'} size={18} color={selectedRole === 'kasir' ? colors.primary : colors.subtle} />
              <T variant="title" color={selectedRole === 'kasir' ? colors.ink : colors.muted}>User</T>
            </Tap>
            <Tap
              accessibilityRole="radio"
              accessibilityLabel="Masuk sebagai Admin"
              aria-checked={selectedRole === 'admin'}
              accessibilityState={{ checked: selectedRole === 'admin' }}
              onPress={() => {
                setSelectedRole('admin');
                setError('');
              }}
              style={[styles.roleOption, selectedRole === 'admin' && styles.roleOptionSelected]}>
              <Icon name={selectedRole === 'admin' ? 'check-circle' : 'circle-outline'} size={18} color={selectedRole === 'admin' ? colors.primary : colors.subtle} />
              <T variant="title" color={selectedRole === 'admin' ? colors.ink : colors.muted}>Admin</T>
            </Tap>
          </View>
          <T variant="small" color={colors.muted}>
            {selectedRole === 'admin'
              ? 'Semua fitur kasir, ditambah pengelolaan akun dan cadangan data.'
              : 'Penjualan, produk, riwayat transaksi, laporan, dan pengaturan toko.'}
          </T>
        </View>
        <Field
          icon="account-outline"
          placeholder="Nomor Telepon / Username"
          value={username}
          onChangeText={(v) => (setUsername(v), setError(''))}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          returnKeyType="next"
          error={!!error}
        />
        <Field
          icon="lock-outline"
          placeholder="Password"
          value={password}
          onChangeText={(v) => (setPassword(v), setError(''))}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoComplete="current-password"
          returnKeyType="go"
          onSubmitEditing={submit}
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
        {!!error && (
          <T variant="small" color={colors.danger} accessibilityLiveRegion="polite">
            {error}
          </T>
        )}
        <Button label="Masuk" onPress={submit} loading={busy} style={styles.submit} />
        <T color={colors.muted} style={styles.switch}>
          Belum punya akun?{' '}
          <Link href="/register" style={styles.link}>
            Daftar
          </Link>
        </T>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.md },
  roleSelector: { gap: space.xs },
  roleOptions: { flexDirection: 'row', gap: space.sm },
  roleOption: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  roleOptionSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  eye: { marginRight: -space.md },
  submit: { marginTop: space.sm },
  switch: { textAlign: 'center', marginTop: space.sm },
  link: { color: colors.primaryDark, fontFamily: font.bold, paddingVertical: space.md },
});
