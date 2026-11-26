import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, typography } from '../../../theme';

export type NavigationTab = 'home' | 'search' | 'library' | 'profile';

interface BottomNavigationProps {
  activeTab?: NavigationTab;
  onTabPress?: (tab: NavigationTab) => void;
}

const navigationItems: {
  id: NavigationTab;
  label: string;
  icon: string;
}[] = [
  { id: 'home', label: 'HOME', icon: 'home-outline' },
  { id: 'search', label: 'SEARCH', icon: 'search-outline' },
  { id: 'library', label: 'LIBRARY', icon: 'library-outline' },
  { id: 'profile', label: 'PROFILE', icon: 'person-circle-outline' },
];

export function BottomNavigation({
  activeTab = 'home',
  onTabPress,
}: BottomNavigationProps) {
  return (
    <View style={styles.container}>
      {navigationItems.map((item) => {
        const isActive = item.id === activeTab;

        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: isActive }}
            onPress={() => onTabPress?.(item.id)}
            style={({ pressed }) => [
              styles.item,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name={item.icon as keyof typeof Ionicons.glyphMap}
              size={21}
              color={isActive ? colors.accent : colors.textSecondary}
            />

            <Text
              style={[
                styles.label,
                isActive && styles.activeLabel,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  label: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.xs - 1,
    fontWeight: '700',
    letterSpacing: 1,
  },
  activeLabel: {
    color: colors.accent,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.65,
  },
});
