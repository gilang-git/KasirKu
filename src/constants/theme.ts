import type { TextStyle } from 'react-native';

export const colors = {
  ink: '#2545A8',
  onInk: '#FFFFFF',
  inkRaised: '#4863B6',
  onInkMuted: '#E8EEFF',
  primary: '#2F56CC',
  onPrimary: '#FFFFFF',
  primaryDark: '#2545A8',
  primarySoft: '#E7EDFC',
  primaryTint: '#F3F6FE',
  bg: '#F3F5F8',
  surfaceSoft: '#F1F4F8',
  surface: '#FFFFFF',
  border: '#DCE2EA',
  text: '#172033',
  muted: '#566174',
  subtle: '#687487',
  danger: '#B93227',
  dangerSoft: '#FBE4E0',
  accent: '#16836F',
  onAccent: '#FFFFFF',
  ring: '#1D65D6',
  media: '#0B0F0D',
  onMedia: '#FFFFFF',
} as const;

export const panel = { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border } as const;

export const radius = { sm: 8, md: 12, lg: 18, xl: 24, full: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;

export const font = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const type = {
  display: { fontFamily: font.extrabold, fontSize: 44, lineHeight: 48, letterSpacing: -1.5 },
  h1: { fontFamily: font.extrabold, fontSize: 30, lineHeight: 36, letterSpacing: -0.8 },
  h2: { fontFamily: font.bold, fontSize: 20, lineHeight: 26, letterSpacing: -0.3 },
  title: { fontFamily: font.bold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 22 },
  bodyMedium: { fontFamily: font.medium, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: font.semibold, fontSize: 13, lineHeight: 18 },
  small: { fontFamily: font.regular, fontSize: 13, lineHeight: 18 },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;
