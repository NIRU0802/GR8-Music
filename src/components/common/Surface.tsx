import React from 'react';
import {
  View,
  StyleSheet,
  type ViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radius, spacing } from '../../theme';

type SurfaceVariant = 'default' | 'elevated' | 'accent';

interface SurfaceProps extends ViewProps {
  variant?: SurfaceVariant;
  padding?: keyof typeof spacing;
  rounded?: keyof typeof radius;
  bordered?: boolean;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

const variantStyles: Record<SurfaceVariant, ViewStyle> = {
  default: {
    backgroundColor: colors.surface,
  },
  elevated: {
    backgroundColor: colors.surfaceElevated,
  },
  accent: {
    backgroundColor: colors.surfaceAccent,
  },
};

export function Surface({
  variant = 'default',
  padding = 'base',
  rounded = 'lg',
  bordered = false,
  children,
  style,
  ...rest
}: SurfaceProps) {
  return (
    <View
      {...rest}
      style={[
        styles.base,
        variantStyles[variant],
        {
          padding: spacing[padding],
          borderRadius: radius[rounded],
        },
        bordered && styles.bordered,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
  bordered: {
    borderWidth: 1,
    borderColor: colors.border,
  },
});
