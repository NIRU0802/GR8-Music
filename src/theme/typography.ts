export const typography = {
  fontSize: {
    xs: 9,
    sm: 11,
    md: 13,
    base: 15,
    lg: 18,
    xl: 22,
    '2xl': 28,
    '3xl': 34,
    display: 42,
  },

  fontWeight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
    black: '900',
  },

  lineHeight: {
    tight: 1.1,
    normal: 1.4,
    relaxed: 1.6,
  },

  letterSpacing: {
    tight: -1.5,
    normal: 0,
    wide: 1,
    wider: 2,
    widest: 2.5,
  },
} as const;

export type TypographyTheme = typeof typography;
