import { Link, Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AuthShell } from '@/components/auth-shell';
import { Button, Field, IconButton, T } from '@/components/ui';
import { colors, font, space } from '@/constants/theme';
import { useStore } from '@/lib/store';

export default function LoginScreen() {
  const router = useRouter();
  const { ready, user, login } = useStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (ready && user && !busy) return <Redirect href="/beranda" />;

  async function submit() {
    if (!username.trim() || !password) return setError('Isi nomor telepon/username dan password dulu.');
    setBusy(true);
    const result = await login(username, password);
    if (result.ok) return router.replace('/beranda');
    setBusy(false);
    setError(result.error);
  }

  return (
    <AuthShell title="Masuk" subtitle="Lanjutkan berjualan dengan akun kasir Anda.">
      <View style={styles.form}>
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
  eye: { marginRight: -space.md },
  submit: { marginTop: space.sm },
  switch: { textAlign: 'center', marginTop: space.sm },
  link: { color: colors.primaryDark, fontFamily: font.bold, paddingVertical: space.md },
});
