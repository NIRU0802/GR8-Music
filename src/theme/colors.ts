export const colors = {
  background: '#09090D',
  surface: '#14141B',
  surfaceElevated: '#1D1D27',
  surfaceAccent: '#1B1925',

  primary: '#A78BFA',
  primaryMuted: '#55418B',
  accent: '#D7FF64',

  textPrimary: '#F5F3FA',
  textSecondary: '#85838F',
  textMuted: '#625F6D',

  border: '#25242E',
  borderAccent: '#393044',

  white: '#FFFFFF',
  black: '#000000',

  mood: {
    purple: '#55418B',
    green: '#D7FF64',
    blue: '#354B75',
    pink: '#80506D',
  },

  overlay: 'rgba(8, 7, 17, 0.48)',
} as const;

export type ColorTheme = typeof colors;
