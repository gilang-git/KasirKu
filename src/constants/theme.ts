import type { TextStyle } from 'react-native';

export const colors = {
  primary: '#0F7A52',
  primaryDark: '#0B5F40',
  primarySoft: '#E5F3EC',
  primaryTint: '#F1F8F4',
  bg: '#F6F9F7',
  surface: '#FFFFFF',
  border: '#E1E9E4',
  text: '#11261C',
  muted: '#56675E',
  faint: '#8A9891',
  danger: '#B93227',
  dangerSoft: '#FBE9E7',
  accent: '#F2B441',
  camera: '#0B0F0D',
} as const;

export const radius = { sm: 8, md: 12, lg: 16, full: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;

export const font = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const type = {
  display: { fontFamily: font.bold, fontSize: 34, lineHeight: 42, letterSpacing: -0.5 },
  h1: { fontFamily: font.bold, fontSize: 24, lineHeight: 32, letterSpacing: -0.3 },
  h2: { fontFamily: font.bold, fontSize: 18, lineHeight: 26 },
  title: { fontFamily: font.semibold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 22 },
  bodyMedium: { fontFamily: font.medium, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: font.semibold, fontSize: 13, lineHeight: 18 },
  small: { fontFamily: font.regular, fontSize: 12, lineHeight: 17 },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;
