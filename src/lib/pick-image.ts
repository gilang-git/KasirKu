import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export async function pickImageFromLibrary() {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.6,
    base64: Platform.OS === 'web',
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  return Platform.OS === 'web' && asset.base64
    ? `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`
    : asset.uri;
}
