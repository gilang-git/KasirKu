import type { useRouter } from 'expo-router';

export function goHome(router: ReturnType<typeof useRouter>) {
  if (router.canDismiss()) router.dismissAll();
  router.navigate('/beranda');
}
