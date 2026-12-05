import type { TextStyle } from 'react-native';

export const colors = {
  ink: '#2F56CC',
  inkSoft: 'rgba(255, 255, 255, 0.18)',
  onInkMuted: '#E6ECFF',
  primary: '#2F56CC',
  primaryDark: '#2545A8',
  primarySoft: '#DCE5FA',
  primaryTint: '#EEF2FD',
  bg: '#E4EBFB',
  fill: 'rgba(47, 86, 204, 0.08)',
  surface: 'rgba(255, 255, 255, 0.62)',
  sheet: '#F6F8FE',
  glassBorder: 'rgba(255, 255, 255, 0.9)',
  border: 'rgba(19, 26, 53, 0.1)',
  text: '#131A35',
  muted: '#4A5372',
  faint: '#545D7C',
  danger: '#B93227',
  dangerSoft: '#FBE4E0',
  accent: '#6B4BD6',
  camera: '#0B0F0D',
} as const;

export const gradient = {
  brand: ['#2F56CC', '#6B4BD6'],
  page: ['#DCE8FC', '#EAE4FB', '#D8E6FA'],
} as const;

export const glass = { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.glassBorder } as const;

export const radius = { sm: 10, md: 16, lg: 24, xl: 32, full: 999 } as const;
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
  small: { fontFamily: font.regular, fontSize: 12, lineHeight: 17 },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;
