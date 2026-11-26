import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius, spacing, typography } from '../../../theme';

interface MiniPlayerProps {
  title?: string;
  artist?: string;
  artworkUrl?: string;
  isPlaying?: boolean;
  onTogglePlayback?: () => void;
  onQueuePress?: () => void;
  onOpenPlayer?: () => void;
}

const DEFAULT_ARTWORK =
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200';

export function MiniPlayer({
  title = 'Midnight City',
  artist = "M83 · Hurry Up, We're Dreaming",
  artworkUrl = DEFAULT_ARTWORK,
  isPlaying = false,
  onTogglePlayback,
  onQueuePress,
  onOpenPlayer,
}: MiniPlayerProps) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open full-screen player"
        onPress={onOpenPlayer}
      >
        <Image
          source={{ uri: artworkUrl || DEFAULT_ARTWORK }}
          style={styles.artwork}
        />
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open full-screen player"
        onPress={onOpenPlayer}
        style={styles.info}
      >
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        <Text style={styles.artist} numberOfLines={1}>
          {artist}
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isPlaying ? 'Pause playback' : 'Start playback'}
        disabled={!onTogglePlayback}
        onPress={onTogglePlayback}
        style={({ pressed }) => [
          styles.playButton,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons
          name={isPlaying ? 'pause' : 'play'}
          size={17}
          color="#11120B"
        />
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open playback queue"
        disabled={!onQueuePress}
        onPress={onQueuePress}
        style={({ pressed }) => [
          styles.queueButton,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons
          name="list-outline"
          size={23}
          color={colors.textPrimary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAccent,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm + 2,
    borderRadius: 17,
    padding: spacing.sm + 2,
    borderWidth: 1,
    borderColor: colors.borderAccent,
    gap: spacing.md - 1,
  },
  artwork: {
    width: 43,
    height: 43,
    borderRadius: radius.md - 2,
    backgroundColor: colors.surfaceElevated,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    color: colors.textPrimary,
    fontSize: typography.fontSize.sm + 1,
    fontWeight: '800',
  },
  artist: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.xs,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  queueButton: {
    paddingHorizontal: spacing.xs + 1,
  },
  pressed: {
    opacity: 0.7,
  },
});
