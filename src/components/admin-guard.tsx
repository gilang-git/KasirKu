import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';

import { useStore } from '@/lib/store';

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user } = useStore();
  if (user?.role !== 'admin') return <Redirect href="/beranda" />;
  return <>{children}</>;
}
