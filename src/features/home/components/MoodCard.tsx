import React from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '../../../components/common/AppText';
import { colors, radius, spacing } from '../../../theme';

export type MoodColor = 'purple' | 'green' | 'blue' | 'pink';

export interface Mood {
  id: string;
  name: string;
  symbol: string;
  number: string;
  color: MoodColor;
}

interface MoodCardProps {
  mood: Mood;
  onPress?: (mood: Mood) => void;
  style?: StyleProp<ViewStyle>;
}

const moodColors: Record<MoodColor, string> = {
  purple: colors.mood.purple,
  green: colors.mood.green,
  blue: colors.mood.blue,
  pink: colors.mood.pink,
};

export function MoodCard({ mood, onPress, style }: MoodCardProps) {
  const isGreen = mood.color === 'green';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${mood.name} mood`}
      onPress={() => onPress?.(mood)}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: moodColors[mood.color] },
        pressed && styles.pressed,
        style,
      ]}
    >
      <View>
        <Ionicons
          name={mood.symbol as keyof typeof Ionicons.glyphMap}
          size={24}
          color={isGreen ? colors.textPrimary : colors.white}
        />
      </View>

      <View style={styles.textContainer}>
        <AppText
          color={isGreen ? 'primary' : 'white'}
          weight="extrabold"
          style={styles.name}
        >
          {mood.name}
        </AppText>

        <AppText
          color={isGreen ? 'primary' : 'white'}
          weight="extrabold"
          style={[
            styles.number,
            isGreen && styles.greenNumber,
          ]}
        >
          MOOD {mood.number}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 124,
    height: 125,
    borderRadius: radius.lg + 1,
    padding: spacing.md + 1,
    justifyContent: 'space-between',
  },
  textContainer: {
    gap: spacing.xs,
  },
  name: {
    fontSize: 13,
  },
  number: {
    fontSize: 7,
    letterSpacing: 1,
    color: '#E1D9F2',
  },
  greenNumber: {
    color: '#515B2C',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
});
