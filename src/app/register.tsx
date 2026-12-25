import { Link, Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AuthShell } from '@/components/auth-shell';
import { Button, Field, IconButton, T } from '@/components/ui';
import { colors, font, space } from '@/constants/theme';
import { useStore } from '@/lib/store';

export default function RegisterScreen() {
  const router = useRouter();
  const { ready, user, register, users } = useStore();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (ready && user && !busy) return <Redirect href="/beranda" />;

  async function submit() {
    if (!name.trim()) return setError('Isi nama Anda dulu.');
    if (username.trim().length < 3) return setError('Nomor telepon/username minimal 3 karakter.');
    if (password.length < 6) return setError('Password minimal 6 karakter.');
    setBusy(true);
    const result = await register(name, username, password);
    if (result.ok) return router.replace('/beranda');
    setBusy(false);
    setError(result.error);
  }

  const clear = (set: (v: string) => void) => (v: string) => (set(v), setError(''));

  return (
    <AuthShell
      title="Daftar"
      subtitle={users.length === 0 ? 'Buat akun admin pertama untuk mengelola toko.' : 'Buat akun kasir baru di perangkat ini.'}>
      <View style={styles.form}>
        <Field icon="store-outline" placeholder="Nama Anda" value={name} onChangeText={clear(setName)} autoComplete="name" returnKeyType="next" />
        <Field
          icon="account-outline"
          placeholder="Nomor Telepon / Username"
          value={username}
          onChangeText={clear(setUsername)}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          returnKeyType="next"
        />
        <Field
          icon="lock-outline"
          placeholder="Password (minimal 6 karakter)"
          value={password}
          onChangeText={clear(setPassword)}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoComplete="new-password"
          returnKeyType="go"
          onSubmitEditing={submit}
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
        <Button label="Daftar" onPress={submit} loading={busy} style={styles.submit} />
        <T color={colors.muted} style={styles.switch}>
          Sudah punya akun?{' '}
          <Link href="/login" replace style={styles.link}>
            Masuk
          </Link>
        </T>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.md },
  eye: { marginRight: -space.md },
  submit: { marginTop: space.sm },
  switch: { textAlign: 'center', marginTop: space.sm },
  link: { color: colors.primaryDark, fontFamily: font.bold, paddingVertical: space.md },
});
