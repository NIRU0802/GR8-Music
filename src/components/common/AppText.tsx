import React from 'react';
import {
  Text as RNText,
  type TextProps as RNTextProps,
  type StyleProp,
  type TextStyle,
} from 'react-native';

import { colors, typography } from '../../theme';

type TextVariant =
  | 'display'
  | 'heading'
  | 'subheading'
  | 'body'
  | 'caption'
  | 'overline';

type TextColor =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'accent'
  | 'white';

interface AppTextProps extends RNTextProps {
  variant?: TextVariant;
  color?: TextColor;
  weight?: 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold' | 'black';
  align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
  style?: StyleProp<TextStyle>;
  children: React.ReactNode;
}

const variantStyles: Record<TextVariant, TextStyle> = {
  display: {
    fontSize: typography.fontSize.display,
    lineHeight: typography.fontSize.display * typography.lineHeight.tight,
    letterSpacing: typography.letterSpacing.tight,
  },
  heading: {
    fontSize: typography.fontSize['2xl'],
    lineHeight: typography.fontSize['2xl'] * typography.lineHeight.tight,
  },
  subheading: {
    fontSize: typography.fontSize.lg,
    lineHeight: typography.fontSize.lg * typography.lineHeight.normal,
  },
  body: {
    fontSize: typography.fontSize.base,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
  },
  caption: {
    fontSize: typography.fontSize.sm,
    lineHeight: typography.fontSize.sm * typography.lineHeight.normal,
  },
  overline: {
    fontSize: typography.fontSize.xs,
    letterSpacing: typography.letterSpacing.wider,
    textTransform: 'uppercase',
  },
};

const colorStyles: Record<TextColor, string> = {
  primary: colors.textPrimary,
  secondary: colors.textSecondary,
  muted: colors.textMuted,
  accent: colors.accent,
  white: colors.white,
};

export function AppText({
  variant = 'body',
  color = 'primary',
  weight = 'regular',
  align = 'auto',
  style,
  children,
  ...rest
}: AppTextProps) {
  return (
    <RNText
      {...rest}
      style={[
        variantStyles[variant],
        {
          color: colorStyles[color],
          fontWeight: typography.fontWeight[weight],
          textAlign: align,
        },
        style,
      ]}
    >
      {children}
    </RNText>
  );
}
