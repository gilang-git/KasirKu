import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, EmptyState, Header, Screen, T } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import { persistPhoto } from '@/lib/proof-storage';
import { useStore } from '@/lib/store';

export default function PratinjauScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { draftProof, cartLines, checkout } = useStore();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function save() {
    if (!draftProof) return;
    setSaving(true);
    setError('');
    try {
      const proofUri = await persistPhoto(draftProof, 'bukti');
      const trx = checkout('qris', proofUri);
      router.replace({ pathname: '/sukses', params: { id: trx.id } });
    } catch {
      setSaving(false);
      setError('Foto gagal disimpan. Periksa sisa penyimpanan lalu coba lagi.');
    }
  }

  if (!draftProof || cartLines.length === 0)
    return (
      <Screen>
        <Header title="Bukti Pembayaran QRIS" />
        {!saving && (
          <EmptyState
            icon="image-outline"
            title="Belum ada foto"
            text="Ambil foto bukti pembayaran QRIS terlebih dahulu."
            action={<Button label="Kembali" onPress={() => router.back()} />}
          />
        )}
      </Screen>
    );

  return (
    <Screen>
      <Header title="Bukti Pembayaran QRIS" />
      <View style={styles.photoWrap}>
        <Image source={{ uri: draftProof }} style={styles.photo} contentFit="cover" accessibilityLabel="Pratinjau foto bukti pembayaran" />
      </View>
      <View style={[styles.footer, { paddingBottom: insets.bottom + space.lg }]}>
        {!!error && (
          <T variant="small" color={colors.danger} accessibilityLiveRegion="polite">
            {error}
          </T>
        )}
        <Button label="Ambil Ulang" icon="camera-retake-outline" variant="outline" onPress={() => router.back()} disabled={saving} />
        <Button label="Simpan Foto" icon="content-save-outline" variant="accent" onPress={save} loading={saving} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  photoWrap: { flex: 1, paddingHorizontal: space.lg },
  photo: { flex: 1, borderRadius: radius.lg, backgroundColor: colors.border },
  footer: { paddingHorizontal: space.lg, paddingTop: space.lg, gap: space.md },
});
