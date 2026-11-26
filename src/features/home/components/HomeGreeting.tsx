import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../theme';

interface HomeGreetingProps {
  firstLine?: string;
  highlightedLine?: string;
  caption?: string;
}

export function HomeGreeting({
  firstLine = 'Your sound,',
  highlightedLine = 'your universe.',
  caption = 'A little music can change everything.',
}: HomeGreetingProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.firstLine}>{firstLine}</Text>
      <Text style={styles.highlightedLine}>{highlightedLine}</Text>
      <Text style={styles.caption}>{caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 32,
    marginBottom: 22,
  },
  firstLine: {
    color: colors.textPrimary,
    fontSize: 30,
    fontWeight: '300',
    letterSpacing: -1.5,
  },
  highlightedLine: {
    color: colors.primary,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1.7,
    marginTop: -3,
  },
  caption: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 8,
  },
});
