import { colors } from './colors';
import { typography } from './typography';
import { layout, radius, spacing } from './spacing';

export const theme = {
  colors,
  typography,
  layout,
  radius,
  spacing,
} as const;

export type Theme = typeof theme;

export { colors, typography, layout, radius, spacing };
