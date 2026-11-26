import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, radius, spacing, typography } from '../../../theme';

interface FeaturedCardProps {
  onPress?: () => void;
}

export function FeaturedCard({ onPress }: FeaturedCardProps) {
  return (
    <View style={styles.container}>
      <ImageBackground
        source={{
          uri: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1000',
        }}
        resizeMode="cover"
        style={styles.image}
      >
        <View style={styles.overlay} />

        <View style={styles.content}>
          <View style={styles.tag}>
            <View style={styles.liveDot} />
            <Text style={styles.tagText}>YOUR DAILY ESCAPE</Text>
          </View>

          <View>
            <Text style={styles.subtitle}>ENTER THE NIGHT</Text>

            <Text style={styles.title}>
              Beyond
              {'\n'}the ordinary.
            </Text>

            <Text style={styles.description}>
              Soundtracks for wherever your mind wanders.
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Explore mix"
              onPress={onPress}
              disabled={!onPress}
              style={({ pressed }) => [
                styles.exploreButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.exploreButtonText}>EXPLORE MIX</Text>
              <Ionicons name="arrow-up-right-box" size={18} color="#11120B" />
            </Pressable>
          </View>
        </View>

        <View style={styles.counter}>
          <Text style={styles.counterText}>01 / 04</Text>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 340,
    borderRadius: radius['2xl'],
    overflow: 'hidden',
    backgroundColor: colors.surface,
    position: 'relative',
  },
  image: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.overlay,
  },
  content: {
    flex: 1,
    padding: 22,
    justifyContent: 'space-between',
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(9, 9, 13, 0.55)',
    paddingHorizontal: 11,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    gap: 7,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  tagText: {
    color: colors.textPrimary,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  subtitle: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2.5,
    marginBottom: 10,
  },
  title: {
    color: colors.white,
    fontSize: 39,
    lineHeight: 43,
    fontWeight: '900',
    letterSpacing: -1.7,
  },
  description: {
    color: '#E2DFE9',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 10,
    maxWidth: 230,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.accent,
    paddingHorizontal: 17,
    paddingVertical: spacing.md,
    borderRadius: radius.full,
    marginTop: 18,
    gap: 15,
  },
  exploreButtonText: {
    color: '#11120B',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  counter: {
    position: 'absolute',
    right: spacing.base + 4,
    top: spacing.xl,
  },
  counterText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  pressed: {
    opacity: 0.8,
  },
});
