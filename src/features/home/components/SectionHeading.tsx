import React from 'react';
import {
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { AppText } from '../../../components/common/AppText';
import { colors, spacing, typography } from '../../../theme';

interface SectionHeadingProps {
  title: string;
  action?: string;
  onActionPress?: () => void;
}

export function SectionHeading({
  title,
  action,
  onActionPress,
}: SectionHeadingProps) {
  return (
    <View style={styles.container}>
      <AppText
        variant="subheading"
        weight="extrabold"
        style={styles.title}
      >
        {title}
      </AppText>

      {action ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action}
          disabled={!onActionPress}
          onPress={onActionPress}
          style={({ pressed }) => [
            styles.actionContainer,
            pressed && styles.pressed,
          ]}
        >
          <AppText
            color="accent"
            weight="extrabold"
            style={styles.action}
          >
            {action}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing['3xl'] - spacing.xs,
    marginBottom: spacing.base,
  },
  title: {
    color: colors.textPrimary,
    fontSize: typography.fontSize.lg + 1,
    letterSpacing: -0.5,
  },
  actionContainer: {
    paddingVertical: spacing.xs,
    paddingLeft: spacing.sm,
  },
  action: {
    fontSize: typography.fontSize.xs,
    letterSpacing: 1,
  },
  pressed: {
    opacity: 0.7,
  },
});
