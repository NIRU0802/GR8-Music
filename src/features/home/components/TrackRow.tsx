import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, radius, spacing, typography } from '../../../theme';
import type { HomeTrack } from './homeTracks';

interface TrackRowProps {
  track: HomeTrack;
  index: number;
  onPress?: (track: HomeTrack) => void;
}

export function TrackRow({ track, index, onPress }: TrackRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Play ${track.title} by ${track.artist}`}
      onPress={() => onPress?.(track)}
      style={styles.container}
    >
      <Text style={styles.index}>
        {String(index + 1).padStart(2, '0')}
      </Text>

      <Image
        source={{ uri: track.image }}
        style={styles.artwork}
      />

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {track.title}
        </Text>

        <Text style={styles.artist} numberOfLines={1}>
          {track.artist}
        </Text>
      </View>

      <Text style={styles.duration}>
        {track.duration}
      </Text>

      <Ionicons
        name="ellipsis-horizontal"
        size={18}
        color={colors.textSecondary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  index: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.xs + 1,
    width: 18,
    fontWeight: '700',
  },
  artwork: {
    width: 49,
    height: 49,
    borderRadius: radius.md - 1,
    backgroundColor: colors.surfaceElevated,
  },
  info: {
    flex: 1,
    gap: spacing.xs + 1,
  },
  title: {
    color: colors.textPrimary,
    fontSize: typography.fontSize.md,
    fontWeight: '700',
  },
  artist: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.xs + 1,
  },
  duration: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.xs + 1,
  },
  more: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.md,
    paddingLeft: spacing.xs,
  },
});
