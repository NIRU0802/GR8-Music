import React from 'react';
import {
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radius, spacing } from '../../theme';

type IconButtonVariant = 'default' | 'subtle' | 'accent';

interface AppIconButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  icon: React.ReactNode;
  onPress: () => void;
  variant?: IconButtonVariant;
  size?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel: string;
}

const variantStyles: Record<IconButtonVariant, ViewStyle> = {
  default: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  subtle: {
    backgroundColor: 'transparent',
  },
  accent: {
    backgroundColor: colors.surfaceAccent,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
};

export function AppIconButton({
  icon,
  onPress,
  variant = 'default',
  size = 44,
  disabled = false,
  style,
  accessibilityLabel,
  ...rest
}: AppIconButtonProps) {
  return (
    <Pressable
      {...rest}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        {
          width: size,
          height: size,
          borderRadius: radius.full,
        },
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.94 }],
  },
});
