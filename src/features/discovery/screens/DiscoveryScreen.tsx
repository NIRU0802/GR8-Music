import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
  searchJamendoTracks,
  type JamendoTrack,
} from '../services/jamendoApi';

import { colors, spacing, typography } from '../../../theme';

interface DiscoveryScreenProps {
  onTrackPlay: (track: JamendoTrack, queue: JamendoTrack[]) => void;
}

export function DiscoveryScreen({
  onTrackPlay,
}: DiscoveryScreenProps) {
  const [query, setQuery] = useState('');
  const [tracks, setTracks] = useState<JamendoTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    const normalizedQuery = query.trim();

    if (!normalizedQuery || loading) {
      return;
    }

    Keyboard.dismiss();
    setLoading(true);
    setError(null);
    setSearched(true);
    setTracks([]);

    try {
      const results = await searchJamendoTracks(normalizedQuery, 30);
      setTracks(results);
    } catch (searchError) {
      setError(
        searchError instanceof Error
          ? searchError.message
          : 'Unable to search music right now.',
      );
    } finally {
      setLoading(false);
    }
  };

  const playableTracks = tracks.filter(
    (track) => track.canStreamInApp && Boolean(track.streamUrl),
  );

  return (
    <View style={styles.container}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>EXPLORE THE SOUND</Text>
          <Text style={styles.title}>Discover</Text>
          <Text style={styles.subtitle}>
            Find your next favorite track.
          </Text>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons
            name="search-outline"
            size={21}
            color={colors.textSecondary}
          />

          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            placeholder="Artists, tracks or genres..."
            placeholderTextColor={colors.textSecondary}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.searchInput}
          />

          {query.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
            >
              <Ionicons
                name="close-circle"
                size={19}
                color={colors.textSecondary}
              />
            </Pressable>
          )}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Search music"
            disabled={!query.trim() || loading}
            onPress={handleSearch}
            style={[
              styles.searchButton,
              (!query.trim() || loading) && styles.disabledButton,
            ]}
          >
            <Ionicons name="arrow-forward" size={19} color="#11120B" />
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {searched ? 'Search results' : 'Start exploring'}
          </Text>

          {searched && (
            <Text style={styles.resultCount}>
              {playableTracks.length} PLAYABLE
            </Text>
          )}
        </View>

        {loading && (
          <View style={styles.feedback}>
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={styles.feedbackText}>
              Finding your sound...
            </Text>
          </View>
        )}

        {!loading && error && (
          <View style={styles.feedback}>
            <Ionicons
              name="cloud-offline-outline"
              size={34}
              color={colors.textSecondary}
            />
            <Text style={styles.feedbackTitle}>
              Search unavailable
            </Text>
            <Text style={styles.feedbackText}>{error}</Text>

            <Pressable
              onPress={handleSearch}
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>TRY AGAIN</Text>
            </Pressable>
          </View>
        )}

        {!loading && !error && !searched && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="musical-notes-outline"
                size={32}
                color={colors.accent}
              />
            </View>
            <Text style={styles.emptyTitle}>
              Music without boundaries.
            </Text>
            <Text style={styles.feedbackText}>
              Search artists, songs or genres to discover music
              available for streaming.
            </Text>
          </View>
        )}

        {!loading && !error && searched && playableTracks.length === 0 && (
          <View style={styles.feedback}>
            <Ionicons
              name="headset-outline"
              size={34}
              color={colors.textSecondary}
            />
            <Text style={styles.feedbackTitle}>
              No eligible tracks found
            </Text>
            <Text style={styles.feedbackText}>
              Try another search. Only tracks with an approved
              streaming source and supported license are shown.
            </Text>
          </View>
        )}

        {!loading &&
          !error &&
          playableTracks.map((track) => (
            <Pressable
              key={track.id}
              accessibilityRole="button"
              accessibilityLabel={`Play ${track.title} by ${track.artist}`}
              onPress={() => onTrackPlay(track, playableTracks)}
              style={({ pressed }) => [
                styles.trackRow,
                pressed && styles.trackPressed,
              ]}
            >
              {track.artworkUrl ? (
                <Image
                  source={{ uri: track.artworkUrl }}
                  style={styles.artwork}
                />
              ) : (
                <View style={[styles.artwork, styles.artworkFallback]}>
                  <Ionicons
                    name="musical-note"
                    size={23}
                    color={colors.textSecondary}
                  />
                </View>
              )}

              <View style={styles.trackInfo}>
                <Text style={styles.trackTitle} numberOfLines={1}>
                  {track.title}
                </Text>

                <Text style={styles.artist} numberOfLines={1}>
                  {track.artist}
                </Text>

                <Text style={styles.license} numberOfLines={1}>
                  Jamendo · Creative Commons
                </Text>
              </View>

              <Text style={styles.duration}>
                {formatDuration(track.duration)}
              </Text>

              <Ionicons
                name="play-circle"
                size={29}
                color={colors.accent}
              />
            </Pressable>
          ))}

        <View style={styles.attribution}>
          <Text style={styles.attributionText}>
            Music provided by Jamendo. Track licenses and attribution
            requirements apply to individual recordings.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return '--:--';
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 28,
  },
  header: {
    marginBottom: 25,
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -1.5,
    marginTop: 9,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 6,
  },
  searchContainer: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 15,
    gap: 11,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 13,
    paddingVertical: 15,
  },
  searchButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 31,
    marginBottom: 17,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  resultCount: {
    color: colors.accent,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },
  trackRow: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  trackPressed: {
    opacity: 0.65,
  },
  artwork: {
    width: 53,
    height: 53,
    borderRadius: 11,
    backgroundColor: colors.surfaceElevated,
  },
  artworkFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackInfo: {
    flex: 1,
    gap: 4,
  },
  trackTitle: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  artist: {
    color: colors.textSecondary,
    fontSize: 10,
  },
  license: {
    color: colors.accent,
    fontSize: 8,
    fontWeight: '600',
  },
  duration: {
    color: colors.textSecondary,
    fontSize: 10,
    marginRight: 2,
  },
  feedback: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 22,
    gap: 12,
  },
  feedbackTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  feedbackText: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 7,
    backgroundColor: colors.accent,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 20,
  },
  retryText: {
    color: '#11120B',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 44,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    width: 70,
    height: 70,
    borderRadius: 23,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 19,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 9,
  },
  attribution: {
    marginTop: 28,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  attributionText: {
    color: colors.textSecondary,
    fontSize: 9,
    lineHeight: 15,
    textAlign: 'center',
  },
});
