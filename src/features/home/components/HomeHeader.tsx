import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, typography } from '../../../theme';

interface HomeHeaderProps {
  dateLabel?: string;
  profileInitial?: string;
  onProfilePress?: () => void;
}

export function HomeHeader({
  dateLabel = 'THURSDAY, NOVEMBER 26',
  profileInitial = 'N',
  onProfilePress,
}: HomeHeaderProps) {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.eyebrow}>{dateLabel}</Text>

        <Text style={styles.brand}>
          GR8<Text style={styles.brandAccent}>TUNE</Text>
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        onPress={onProfilePress}
        disabled={!onProfilePress}
        style={({ pressed }) => [
          styles.profileButton,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.profileInitial}>
          {profileInitial}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    color: colors.textSecondary,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
  },
  brand: {
    color: colors.textPrimary,
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -2,
    marginTop: 3,
  },
  brandAccent: {
    color: colors.primary,
  },
  profileButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitial: {
    color: colors.accent,
    fontWeight: '800',
    fontSize: 16,
  },
  pressed: {
    opacity: 0.75,
  },
});
