import React, { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
  usePlayback,
  type PlaybackTrack,
} from '../context/PlaybackContext';
import { colors } from '../../../theme';
import { useLibrary } from '../../library/LibraryContext';

interface PlayerScreenProps {
  visible: boolean;
  onClose: () => void;
  initialQueueVisible?: boolean;
}

export function PlayerScreen({
  visible,
  onClose,
  initialQueueVisible = false,
}: PlayerScreenProps) {
  const {
    currentTrack,
    queue,
    isPlaying,
    isLoading,
    position,
    duration,
    error,
    isShuffled,
    repeatMode,
    togglePlayback,
    seekTo,
    nextTrack,
    previousTrack,
    selectQueueTrack,
    toggleShuffle,
    cycleRepeatMode,
    clearError,
  } = usePlayback();

  const { isFavorite, toggleFavorite } = useLibrary();

  const [queueVisible, setQueueVisible] = useState(initialQueueVisible);
  const [progressWidth, setProgressWidth] = useState(0);

  useEffect(() => {
    if (visible) {
      setQueueVisible(initialQueueVisible);
    }
  }, [visible, initialQueueVisible]);

  const progress =
    duration > 0 ? Math.min(position / duration, 1) : 0;

  const handleProgressPress = (event: {
    nativeEvent: { locationX: number };
  }) => {
    if (progressWidth <= 0 || duration <= 0) return;

    const ratio = Math.max(
      0,
      Math.min(event.nativeEvent.locationX / progressWidth, 1),
    );

    void seekTo(ratio * duration);
  };

  if (!currentTrack) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >


      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close player"
            onPress={onClose}
            style={styles.topButton}
          >
            <Ionicons name="chevron-down" size={27} color={colors.textPrimary} />
          </Pressable>

          <View style={styles.topTitle}>
            <Text style={styles.topEyebrow}>GR8TUNE PLAYER</Text>
            <Text style={styles.topSubtitle}>
              {queueVisible ? 'YOUR QUEUE' : 'NOW PLAYING'}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle queue"
            onPress={() => setQueueVisible((value) => !value)}
            style={styles.topButton}
          >
            <Ionicons
              name={queueVisible ? 'disc-outline' : 'list'}
              size={23}
              color={colors.textPrimary}
            />
          </Pressable>
        </View>

        {queueVisible ? (
          <View style={styles.queueContainer}>
            <View style={styles.queueHeading}>
              <View>
                <Text style={styles.queueTitle}>Up next</Text>
                <Text style={styles.queueSubtitle}>
                  {queue.length} TRACKS IN THIS SESSION
                </Text>
              </View>
              <Ionicons name="musical-notes" size={25} color={colors.accent} />
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.queueList}
            >
              {queue.map((track, index) => {
                const active = track.id === currentTrack.id;

                return (
                  <QueueRow
                    key={`${track.id}-${index}`}
                    track={track}
                    index={index}
                    active={active}
                    onPress={() => {
                      selectQueueTrack(track);
                      setQueueVisible(false);
                    }}
                  />
                );
              })}

              {queue.length === 0 && (
                <Text style={styles.emptyQueue}>
                  Your queue is empty.
                </Text>
              )}
            </ScrollView>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.playerContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.artworkFrame}>
              {currentTrack.artworkUrl ? (
                <Image
                  source={{ uri: currentTrack.artworkUrl }}
                  style={styles.mainArtwork}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.mainArtwork, styles.artworkFallback]}>
                  <Ionicons
                    name="musical-notes"
                    size={90}
                    color={colors.primary}
                  />
                </View>
              )}
            </View>

            <View style={styles.trackDetails}>
              <View style={styles.trackText}>
                <Text style={styles.trackTitle} numberOfLines={2}>
                  {currentTrack.title}
                </Text>
                <Text style={styles.trackArtist} numberOfLines={1}>
                  {currentTrack.artist}
                </Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  isFavorite(currentTrack.id)
                    ? 'Remove from favorites'
                    : 'Add to favorites'
                }
                onPress={() => void toggleFavorite(currentTrack)}
                style={styles.favoriteButton}
              >
                <Ionicons
                  name={isFavorite(currentTrack.id) ? 'heart' : 'heart-outline'}
                  size={25}
                  color={
                    isFavorite(currentTrack.id)
                      ? colors.accent
                      : colors.textSecondary
                  }
                />
              </Pressable>
            </View>

            <View style={styles.progressSection}>
              <Pressable
                accessibilityRole="adjustable"
                accessibilityLabel="Seek through track"
                onLayout={(event) =>
                  setProgressWidth(event.nativeEvent.layout.width)
                }
                onPress={handleProgressPress}
                style={styles.progressTouchArea}
              >
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${progress * 100}%` },
                    ]}
                  />
                  <View
                    style={[
                      styles.progressThumb,
                      { left: `${progress * 100}%` },
                    ]}
                  />
                </View>
              </Pressable>

              <View style={styles.timeLabels}>
                <Text style={styles.timeText}>{formatTime(position)}</Text>
                <Text style={styles.timeText}>
                  -{formatTime(Math.max(duration - position, 0))}
                </Text>
              </View>
            </View>

            <View style={styles.controls}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Toggle shuffle"
                onPress={toggleShuffle}
                style={styles.secondaryControl}
              >
                <Ionicons
                  name="shuffle"
                  size={23}
                  color={isShuffled ? colors.accent : colors.textSecondary}
                />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous track"
                onPress={previousTrack}
                style={styles.mainControl}
              >
                <Ionicons name="play-skip-back" size={29} color={colors.textPrimary} />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
                onPress={togglePlayback}
                style={styles.playControl}
              >
                {isLoading ? (
                  <Ionicons name="hourglass-outline" size={29} color="#11120B" />
                ) : (
                  <Ionicons
                    name={isPlaying ? 'pause' : 'play'}
                    size={31}
                    color="#11120B"
                  />
                )}
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next track"
                onPress={nextTrack}
                style={styles.mainControl}
              >
                <Ionicons name="play-skip-forward" size={29} color={colors.textPrimary} />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Repeat ${repeatMode}`}
                onPress={cycleRepeatMode}
                style={styles.secondaryControl}
              >
                <View>
                  <Ionicons
                    name="repeat"
                    size={23}
                    color={repeatMode !== 'off' ? colors.accent : colors.textSecondary}
                  />
                  {repeatMode === 'one' && (
                    <View style={styles.repeatOneBadge}>
                      <Text style={styles.repeatOneText}>1</Text>
                    </View>
                  )}
                </View>
              </Pressable>
            </View>

            {error && (
              <Pressable
                onPress={clearError}
                style={styles.errorContainer}
              >
                <Text style={styles.errorText}>{error}</Text>
                <Ionicons name="close" size={17} color="#FF8A8A" />
              </Pressable>
            )}

            <Pressable
              accessibilityRole="button"
              onPress={() => setQueueVisible(true)}
              style={styles.upNext}
            >
              <View style={styles.upNextIcon}>
                <Ionicons name="list" size={20} color={colors.accent} />
              </View>
              <View style={styles.upNextInfo}>
                <Text style={styles.upNextTitle}>Playing from your queue</Text>
                <Text style={styles.upNextSubtitle}>
                  {queue.length} tracks · Manage queue
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

interface QueueRowProps {
  track: PlaybackTrack;
  index: number;
  active: boolean;
  onPress: () => void;
}

function QueueRow({
  track,
  index,
  active,
  onPress,
}: QueueRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.queueRow,
        active && styles.activeQueueRow,
        pressed && styles.pressed,
      ]}
    >
      {track.artworkUrl ? (
        <Image source={{ uri: track.artworkUrl }} style={styles.queueArtwork} />
      ) : (
        <View style={[styles.queueArtwork, styles.artworkFallback]}>
          <Ionicons name="musical-note" size={20} color={colors.textSecondary} />
        </View>
      )}

      <View style={styles.queueTrackInfo}>
        <Text
          numberOfLines={1}
          style={[styles.queueTrackTitle, active && styles.activeQueueText]}
        >
          {track.title}
        </Text>
        <Text numberOfLines={1} style={styles.queueTrackArtist}>
          {track.artist}
        </Text>
      </View>

      {active ? (
        <Ionicons name="volume-high" size={19} color={colors.accent} />
      ) : (
        <Text style={styles.queueIndex}>{String(index + 1).padStart(2, '0')}</Text>
      )}
    </Pressable>
  );
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 12,
  },
  topBar: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  topButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    alignItems: 'center',
    gap: 4,
  },
  topEyebrow: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
  },
  topSubtitle: {
    color: colors.textSecondary,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  playerContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 27,
    paddingTop: 22,
    paddingBottom: 35,
  },
  artworkFrame: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 25,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 34,
  },
  mainArtwork: {
    width: '100%',
    height: '100%',
  },
  artworkFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
  },
  trackDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginBottom: 28,
  },
  trackText: {
    flex: 1,
    gap: 7,
  },
  trackTitle: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  trackArtist: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  favoriteButton: {
    padding: 8,
  },
  progressSection: {
    marginBottom: 25,
  },
  progressTouchArea: {
    height: 26,
    justifyContent: 'center',
  },
  progressTrack: {
    height: 5,
    borderRadius: 5,
    backgroundColor: colors.surfaceElevated,
    overflow: 'visible',
  },
  progressFill: {
    height: 5,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  progressThumb: {
    position: 'absolute',
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: colors.accent,
    top: -4,
    marginLeft: -6,
  },
  timeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 7,
  },
  timeText: {
    color: colors.textSecondary,
    fontSize: 10,
    fontVariant: ['tabular-nums'],
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 34,
  },
  secondaryControl: {
    width: 35,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainControl: {
    width: 43,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playControl: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatOneBadge: {
    position: 'absolute',
    right: -5,
    top: -5,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatOneText: {
    color: colors.black,
    fontSize: 8,
    fontWeight: '900',
  },
  upNext: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 12,
  },
  upNextIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surfaceAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upNextInfo: {
    flex: 1,
    gap: 4,
  },
  upNextTitle: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '800',
  },
  upNextSubtitle: {
    color: colors.textSecondary,
    fontSize: 9,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 100, 100, 0.10)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 18,
  },
  errorText: {
    color: '#FF8A8A',
    fontSize: 10,
    flex: 1,
    marginRight: 8,
  },
  queueContainer: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 24,
  },
  queueHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 23,
  },
  queueTitle: {
    color: colors.textPrimary,
    fontSize: 25,
    fontWeight: '900',
  },
  queueSubtitle: {
    color: colors.textSecondary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.3,
    marginTop: 7,
  },
  queueList: {
    paddingBottom: 35,
  },
  queueRow: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  activeQueueRow: {
    backgroundColor: colors.surfaceAccent,
  },
  queueArtwork: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.surfaceElevated,
  },
  queueTrackInfo: {
    flex: 1,
    gap: 5,
  },
  queueTrackTitle: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  activeQueueText: {
    color: colors.accent,
  },
  queueTrackArtist: {
    color: colors.textSecondary,
    fontSize: 10,
  },
  queueIndex: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  emptyQueue: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 50,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.65,
  },
});
