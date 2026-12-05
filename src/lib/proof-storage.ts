import { File, Paths } from 'expo-file-system';

export async function persistPhoto(uri: string, prefix: string) {
  const ext = uri.split('?')[0].match(/\.(\w{3,4})$/)?.[1] ?? 'jpg';
  const dest = new File(Paths.document, `${prefix}-${Date.now()}.${ext}`);
  await new File(uri).copy(dest);
  return dest.uri;
}

export function removePhoto(uri?: string) {
  if (!uri?.startsWith(Paths.document.uri)) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {}
}
