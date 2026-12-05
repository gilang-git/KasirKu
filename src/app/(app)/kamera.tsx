import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera';
import { useIsFocused, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Icon, IconButton, T, Tap } from '@/components/ui';
import { colors, radius, space } from '@/constants/theme';
import { rupiah } from '@/lib/format';
import { pickImageFromLibrary } from '@/lib/pick-image';
import { useStore } from '@/lib/store';

export default function KameraScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { cartTotal, setDraftProof } = useStore();
  const [permission, requestPermission] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [mountError, setMountError] = useState(false);
  const [captureError, setCaptureError] = useState('');

  function acceptPhoto(uri: string) {
    setDraftProof(uri);
    router.push('/pratinjau');
  }

  async function capture() {
    if (!cameraReady || capturing) return;
    setCapturing(true);
    setCaptureError('');
    try {
      const photo = await camera.current?.takePictureAsync({ quality: 0.6 });
      if (photo?.uri) acceptPhoto(photo.uri);
      else setCaptureError('Foto gagal diambil. Coba lagi.');
    } catch {
      setCaptureError('Foto gagal diambil. Coba lagi.');
    } finally {
      setCapturing(false);
    }
  }

  async function pickFromGallery() {
    setCaptureError('');
    try {
      const uri = await pickImageFromLibrary();
      if (uri) acceptPhoto(uri);
    } catch {
      setCaptureError('Galeri tidak bisa dibuka.');
    }
  }

  const gallery = (
    <Tap onPress={pickFromGallery} accessibilityLabel="Pilih foto bukti dari galeri" style={styles.gallery}>
      <Icon name="image-outline" size={20} color="#FFFFFF" />
      <T variant="label" color="#FFFFFF">
        Pilih dari Galeri
      </T>
    </Tap>
  );

  let body;
  if (!permission) {
    body = (
      <View style={styles.message}>
        <ActivityIndicator color="#FFFFFF" />
        <T color="#FFFFFF">Memeriksa izin kamera...</T>
      </View>
    );
  } else if (!permission.granted || mountError) {
    body = (
      <View style={styles.message}>
        <Icon name="camera-off-outline" size={40} color="#FFFFFF" />
        <T variant="h2" color="#FFFFFF" style={styles.center}>
          {mountError ? 'Kamera tidak tersedia' : 'Kamera belum diizinkan'}
        </T>
        <T color="#D5DDD8" style={styles.center}>
          {mountError
            ? 'Perangkat ini tidak bisa membuka kamera. Anda tetap bisa memilih foto bukti dari galeri.'
            : 'KasirKu perlu kamera untuk memotret bukti pembayaran QRIS dari layar pelanggan.'}
        </T>
        {!mountError &&
          (permission.canAskAgain ? (
            <Button label="Izinkan Kamera" variant="light" onPress={requestPermission} style={styles.stretch} />
          ) : (
            <Button label="Buka Pengaturan" variant="light" onPress={() => Linking.openSettings()} style={styles.stretch} />
          ))}
        {gallery}
      </View>
    );
  } else {
    body = (
      <>
        <View style={styles.preview}>
          {focused && (
            <CameraView
              ref={camera}
              style={StyleSheet.absoluteFill}
              facing={facing}
              flash={flash ? 'on' : 'off'}
              onCameraReady={() => setCameraReady(true)}
              onMountError={() => setMountError(true)}
            />
          )}
          <View style={styles.amount} pointerEvents="none">
            <T variant="small" color="#FFFFFF">
              Tagihan {rupiah(cartTotal)}
            </T>
          </View>
        </View>
        {!!captureError && (
          <T variant="small" color="#FFB4AB" style={styles.center} accessibilityLiveRegion="polite">
            {captureError}
          </T>
        )}
        <View style={styles.controls}>
          <IconButton
            icon={flash ? 'flash' : 'flash-off'}
            label={flash ? 'Matikan flash' : 'Nyalakan flash'}
            color="#FFFFFF"
            onPress={() => setFlash((v) => !v)}
            style={styles.round}
          />
          <Tap
            onPress={capture}
            disabled={!cameraReady || capturing}
            accessibilityLabel="Ambil foto bukti pembayaran"
            style={styles.shutter}>
            {capturing ? <ActivityIndicator color={colors.camera} /> : <View style={styles.shutterInner} />}
          </Tap>
          <IconButton
            icon="camera-flip-outline"
            label="Ganti kamera depan atau belakang"
            color="#FFFFFF"
            onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
            style={styles.round}
          />
        </View>
        <View style={styles.galleryRow}>{gallery}</View>
      </>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.lg }]}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <IconButton icon="close" label="Tutup kamera" color="#FFFFFF" onPress={() => router.back()} />
        <T variant="title" color="#FFFFFF" accessibilityRole="header">
          Bukti Pembayaran QRIS
        </T>
      </View>
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.camera, gap: space.lg },
  center: { textAlign: 'center' },
  stretch: { alignSelf: 'stretch', marginTop: space.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.sm },
  preview: { flex: 1, marginHorizontal: space.lg, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: '#1B211E' },
  amount: {
    position: 'absolute',
    top: space.md,
    alignSelf: 'center',
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.sm,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: space.xxl },
  round: { width: 52, height: 52, backgroundColor: '#262D29' },
  shutter: {
    width: 76,
    height: 76,
    borderRadius: radius.full,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: { width: 58, height: 58, borderRadius: radius.full, backgroundColor: '#FFFFFF' },
  galleryRow: { alignItems: 'center' },
  gallery: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 44,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    backgroundColor: '#262D29',
  },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, paddingHorizontal: space.xxl },
});
