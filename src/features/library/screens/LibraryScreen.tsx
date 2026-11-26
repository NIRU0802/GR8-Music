import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing } from '../../../theme';
import { useLibrary } from '../LibraryContext';
import type {
  LibraryTrack,
  Playlist,
  PlaylistTrackRecord,
} from '../types';

type LibraryTab = 'favorites' | 'playlists' | 'recent';

interface LibraryScreenProps {
  onTrackPlay: (track: LibraryTrack, queue: LibraryTrack[]) => void;
}

export function LibraryScreen({ onTrackPlay }: LibraryScreenProps) {
  const {
    favorites,
    playlists,
    recentlyPlayed,
    isLoading,
    error,
    refreshLibrary,
    toggleFavorite,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addToPlaylist,
    removeFromPlaylist,
    loadPlaylistTracks,
    clearHistory,
  } = useLibrary();

  const [activeTab, setActiveTab] = useState<LibraryTab>('favorites');
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [playlistTracks, setPlaylistTracks] = useState<PlaylistTrackRecord[]>([]);
  const [playlistLoading, setPlaylistLoading] = useState(false);

  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [playlistName, setPlaylistName] = useState('');
  const [playlistDescription, setPlaylistDescription] = useState('');

  const [editingPlaylist, setEditingPlaylist] = useState<Playlist | null>(null);
  const [addTrackModalVisible, setAddTrackModalVisible] = useState(false);
  const [trackToAdd, setTrackToAdd] = useState<LibraryTrack | null>(null);

  const [busy, setBusy] = useState(false);

  const loadSelectedPlaylist = useCallback(async (playlistId: number) => {
    setPlaylistLoading(true);

    try {
      const result = await loadPlaylistTracks(playlistId);
      setPlaylistTracks(result);
    } catch {
      Alert.alert('Unable to load playlist', 'Please try again.');
    } finally {
      setPlaylistLoading(false);
    }
  }, [loadPlaylistTracks]);

  useEffect(() => {
    if (selectedPlaylist) {
      void loadSelectedPlaylist(selectedPlaylist.id);
    } else {
      setPlaylistTracks([]);
    }
  }, [selectedPlaylist, loadSelectedPlaylist]);

  const handleCreatePlaylist = async () => {
    if (!playlistName.trim()) {
      Alert.alert('Playlist name required', 'Enter a name for your playlist.');
      return;
    }

    setBusy(true);

    try {
      await createPlaylist(playlistName, playlistDescription);
      setPlaylistName('');
      setPlaylistDescription('');
      setCreateModalVisible(false);
    } catch (creationError) {
      Alert.alert(
        'Could not create playlist',
        creationError instanceof Error
          ? creationError.message
          : 'Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRenamePlaylist = async () => {
    if (!editingPlaylist || !playlistName.trim()) {
      Alert.alert('Playlist name required', 'Enter a valid playlist name.');
      return;
    }

    setBusy(true);

    try {
      await renamePlaylist(
        editingPlaylist.id,
        playlistName,
        playlistDescription,
      );

      setSelectedPlaylist((current) =>
        current?.id === editingPlaylist.id
          ? {
              ...current,
              name: playlistName.trim(),
              description: playlistDescription.trim(),
            }
          : current,
      );

      setEditingPlaylist(null);
      setPlaylistName('');
      setPlaylistDescription('');
    } catch (renameError) {
      Alert.alert(
        'Could not rename playlist',
        renameError instanceof Error
          ? renameError.message
          : 'Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePlaylist = (playlist: Playlist) => {
    Alert.alert(
      'Delete playlist?',
      `Delete "${playlist.name}"? This removes the playlist and its track list.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletePlaylist(playlist.id);

              if (selectedPlaylist?.id === playlist.id) {
                setSelectedPlaylist(null);
              }
            } catch {
              Alert.alert('Delete failed', 'Please try again.');
            }
          },
        },
      ],
    );
  };

  const openCreateModal = () => {
    setPlaylistName('');
    setPlaylistDescription('');
    setEditingPlaylist(null);
    setCreateModalVisible(true);
  };

  const openRenameModal = (playlist: Playlist) => {
    setPlaylistName(playlist.name);
    setPlaylistDescription(playlist.description);
    setEditingPlaylist(playlist);
  };

  const openAddTrackModal = (track: LibraryTrack) => {
    setTrackToAdd(track);
    setAddTrackModalVisible(true);
  };

  const handleAddTrack = async (playlist: Playlist) => {
    if (!trackToAdd) return;

    try {
      await addToPlaylist(playlist.id, trackToAdd);
      setAddTrackModalVisible(false);
      setTrackToAdd(null);

      if (selectedPlaylist?.id === playlist.id) {
        await loadSelectedPlaylist(playlist.id);
      }

      Alert.alert('Added to playlist', `"${trackToAdd.title}" was added to ${playlist.name}.`);
    } catch {
      Alert.alert('Could not add track', 'Please try again.');
    }
  };

  const handleRemoveFavorite = async (track: LibraryTrack) => {
    try {
      await toggleFavorite(track);
    } catch {
      Alert.alert('Could not update favorites', 'Please try again.');
    }
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Clear listening history?',
      'This will remove all recently played entries from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearHistory();
            } catch {
              Alert.alert('Could not clear history', 'Please try again.');
            }
          },
        },
      ],
    );
  };

  const currentTracks: LibraryTrack[] = selectedPlaylist
    ? playlistTracks
    : activeTab === 'favorites'
      ? favorites
      : recentlyPlayed;

  const uniqueRecentTracks = recentlyPlayed.filter(
    (track, index, items) =>
      items.findIndex((item) => item.id === track.id) === index,
  );

  const renderTrack = (
    track: LibraryTrack,
    index: number,
    trailing?: React.ReactNode,
  ) => (
    <View key={`${track.id}-${index}`} style={styles.trackRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Play ${track.title} by ${track.artist}`}
        onPress={() => onTrackPlay(track, currentTracks)}
        style={styles.trackMain}
      >
        {track.artworkUrl ? (
          <Image source={{ uri: track.artworkUrl }} style={styles.artwork} />
        ) : (
          <View style={[styles.artwork, styles.artworkFallback]}>
            <Ionicons name="musical-note" size={21} color={colors.textSecondary} />
          </View>
        )}

        <View style={styles.trackInfo}>
          <Text numberOfLines={1} style={styles.trackTitle}>
            {track.title}
          </Text>
          <Text numberOfLines={1} style={styles.trackArtist}>
            {track.artist}
          </Text>
          {track.provider ? (
            <Text numberOfLines={1} style={styles.provider}>
              {track.provider.toUpperCase()}
            </Text>
          ) : null}
        </View>
      </Pressable>

      {trailing ?? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add track to playlist"
          onPress={() => openAddTrackModal(track)}
          style={styles.iconButton}
        >
          <Ionicons name="add-circle-outline" size={23} color={colors.textSecondary} />
        </Pressable>
      )}
    </View>
  );

  const renderPlaylist = (playlist: Playlist) => (
    <Pressable
      key={playlist.id}
      onPress={() => setSelectedPlaylist(playlist)}
      style={({ pressed }) => [
        styles.playlistCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.playlistArtwork}>
        <Ionicons name="musical-notes" size={26} color={colors.accent} />
      </View>

      <View style={styles.playlistInfo}>
        <Text numberOfLines={1} style={styles.playlistName}>
          {playlist.name}
        </Text>
        <Text style={styles.playlistMeta}>
          {playlist.trackCount} {playlist.trackCount === 1 ? 'TRACK' : 'TRACKS'}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Edit ${playlist.name}`}
        onPress={() => openRenameModal(playlist)}
        style={styles.iconButton}
      >
        <Ionicons name="pencil-outline" size={19} color={colors.textSecondary} />
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete ${playlist.name}`}
        onPress={() => handleDeletePlaylist(playlist)}
        style={styles.iconButton}
      >
        <Ionicons name="trash-outline" size={19} color="#E47D7D" />
      </Pressable>

      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );

  const renderContent = () => {
    if (isLoading || playlistLoading) {
      return (
        <View style={styles.feedback}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.feedbackText}>Loading your music...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.feedback}>
          <Ionicons name="alert-circle-outline" size={35} color="#E47D7D" />
          <Text style={styles.emptyTitle}>Library unavailable</Text>
          <Text style={styles.feedbackText}>{error}</Text>
          <Pressable onPress={() => void refreshLibrary()} style={styles.retryButton}>
            <Text style={styles.retryText}>TRY AGAIN</Text>
          </Pressable>
        </View>
      );
    }

    if (selectedPlaylist) {
      return (
        <>
          <View style={styles.detailHeader}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to playlists"
              onPress={() => setSelectedPlaylist(null)}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={21} color={colors.textPrimary} />
            </Pressable>

            <View style={styles.detailInfo}>
              <Text style={styles.detailEyebrow}>YOUR PLAYLIST</Text>
              <Text numberOfLines={2} style={styles.detailTitle}>
                {selectedPlaylist.name}
              </Text>
              <Text style={styles.detailMeta}>
                {playlistTracks.length} TRACKS
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Play playlist"
              disabled={playlistTracks.length === 0}
              onPress={() => {
                const tracks = playlistTracks;
                if (tracks[0]) onTrackPlay(tracks[0], tracks);
              }}
              style={styles.playAllButton}
            >
              <Ionicons name="play" size={19} color="#11120B" />
            </Pressable>
          </View>

          {playlistTracks.length === 0 ? (
            <EmptyState
              icon="musical-notes-outline"
              title="This playlist is empty"
              description="Add tracks from Favorites or Recently Played."
            />
          ) : (
            playlistTracks.map((track, index) =>
              renderTrack(
                track,
                index,
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${track.title} from playlist`}
                  onPress={async () => {
                    try {
                      await removeFromPlaylist(selectedPlaylist.id, track.id);
                      await loadSelectedPlaylist(selectedPlaylist.id);
                    } catch {
                      Alert.alert('Could not remove track', 'Please try again.');
                    }
                  }}
                  style={styles.iconButton}
                >
                  <Ionicons name="remove-circle-outline" size={22} color={colors.textSecondary} />
                </Pressable>,
              ),
            )
          )}
        </>
      );
    }

    if (activeTab === 'playlists') {
      return (
        <>
          <Pressable onPress={openCreateModal} style={styles.createPlaylistButton}>
            <Ionicons name="add" size={21} color="#11120B" />
            <Text style={styles.createPlaylistText}>CREATE PLAYLIST</Text>
          </Pressable>

          {playlists.length === 0 ? (
            <EmptyState
              icon="albums-outline"
              title="Your playlists start here"
              description="Create a playlist and collect the music you love."
            />
          ) : (
            playlists.map(renderPlaylist)
          )}
        </>
      );
    }

    if (activeTab === 'favorites') {
      return favorites.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="No favorites yet"
          description="Save tracks you love using the heart button in the player."
        />
      ) : (
        favorites.map((track, index) =>
          renderTrack(
            track,
            index,
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Remove ${track.title} from favorites`}
              onPress={() => void handleRemoveFavorite(track)}
              style={styles.iconButton}
            >
              <Ionicons name="heart" size={21} color={colors.accent} />
            </Pressable>,
          ),
        )
      );
    }

    return uniqueRecentTracks.length === 0 ? (
      <EmptyState
        icon="time-outline"
        title="Nothing played yet"
        description="Tracks you listen to will appear here."
      />
    ) : (
      uniqueRecentTracks.map((track, index) => renderTrack(track, index))
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR MUSIC COLLECTION</Text>
            <Text style={styles.title}>Library</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh library"
            onPress={() => void refreshLibrary()}
            style={styles.refreshButton}
          >
            <Ionicons name="refresh-outline" size={21} color={colors.textPrimary} />
          </Pressable>
        </View>

        {!selectedPlaylist && (
          <>
            <View style={styles.tabs}>
              {([
                { id: 'favorites', label: 'Favorites', icon: 'heart-outline' },
                { id: 'playlists', label: 'Playlists', icon: 'albums-outline' },
                { id: 'recent', label: 'Recent', icon: 'time-outline' },
              ] as const).map((tab) => {
                const active = activeTab === tab.id;

                return (
                  <Pressable
                    key={tab.id}
                    onPress={() => setActiveTab(tab.id)}
                    style={[styles.tab, active && styles.activeTab]}
                  >
                    <Ionicons
                      name={tab.icon}
                      size={17}
                      color={active ? colors.accent : colors.textSecondary}
                    />
                    <Text style={[styles.tabText, active && styles.activeTabText]}>
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {activeTab === 'favorites'
                  ? 'Loved tracks'
                  : activeTab === 'playlists'
                    ? 'Your collections'
                    : 'Recently played'}
              </Text>

              {activeTab === 'recent' && recentlyPlayed.length > 0 && (
                <Pressable onPress={handleClearHistory}>
                  <Text style={styles.clearText}>CLEAR HISTORY</Text>
                </Pressable>
              )}
            </View>
          </>
        )}

        {renderContent()}
      </ScrollView>

      <Modal
        visible={createModalVisible || Boolean(editingPlaylist)}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setCreateModalVisible(false);
          setEditingPlaylist(null);
        }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingPlaylist ? 'Rename playlist' : 'New playlist'}
            </Text>

            <TextInput
              value={playlistName}
              onChangeText={setPlaylistName}
              placeholder="Playlist name"
              placeholderTextColor={colors.textMuted}
              maxLength={60}
              style={styles.modalInput}
            />

            <TextInput
              value={playlistDescription}
              onChangeText={setPlaylistDescription}
              placeholder="Description (optional)"
              placeholderTextColor={colors.textMuted}
              maxLength={120}
              style={[styles.modalInput, styles.descriptionInput]}
            />

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => {
                  setCreateModalVisible(false);
                  setEditingPlaylist(null);
                }}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelText}>CANCEL</Text>
              </Pressable>

              <Pressable
                disabled={busy}
                onPress={() =>
                  editingPlaylist
                    ? void handleRenamePlaylist()
                    : void handleCreatePlaylist()
                }
                style={styles.saveButton}
              >
                {busy ? (
                  <ActivityIndicator size="small" color="#11120B" />
                ) : (
                  <Text style={styles.saveText}>
                    {editingPlaylist ? 'SAVE' : 'CREATE'}
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={addTrackModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddTrackModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.addModalHeader}>
              <Text style={styles.modalTitle}>Add to playlist</Text>
              <Pressable onPress={() => setAddTrackModalVisible(false)}>
                <Ionicons name="close" size={23} color={colors.textSecondary} />
              </Pressable>
            </View>

            <Text style={styles.modalSubtitle} numberOfLines={1}>
              {trackToAdd?.title ?? ''}
            </Text>

            {playlists.length === 0 ? (
              <Text style={styles.feedbackText}>
                Create a playlist first to add this track.
              </Text>
            ) : (
              playlists.map((playlist) => (
                <Pressable
                  key={playlist.id}
                  onPress={() => void handleAddTrack(playlist)}
                  style={styles.addPlaylistRow}
                >
                  <Ionicons name="albums-outline" size={21} color={colors.accent} />
                  <Text style={styles.addPlaylistName}>{playlist.name}</Text>
                  <Ionicons name="add-circle-outline" size={21} color={colors.textSecondary} />
                </Pressable>
              ))
            )}

            <Pressable
              onPress={() => setAddTrackModalVisible(false)}
              style={styles.cancelFullButton}
            >
              <Text style={styles.cancelText}>CLOSE</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
}) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={31} color={colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDescription}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 35,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 27,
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
    letterSpacing: -1.4,
    marginTop: 7,
  },
  refreshButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 5,
    gap: 4,
    marginBottom: 28,
  },
  tab: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  activeTab: {
    backgroundColor: colors.surfaceAccent,
  },
  tabText: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  activeTabText: {
    color: colors.accent,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 17,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  clearText: {
    color: '#E47D7D',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  trackRow: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 10,
    paddingVertical: 9,
  },
  trackMain: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  artwork: {
    width: 51,
    height: 51,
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
  trackArtist: {
    color: colors.textSecondary,
    fontSize: 10,
  },
  provider: {
    color: colors.accent,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  iconButton: {
    width: 34,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playlistCard: {
    minHeight: 79,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 12,
  },
  playlistArtwork: {
    width: 52,
    height: 52,
    borderRadius: 13,
    backgroundColor: colors.surfaceAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playlistInfo: {
    flex: 1,
    gap: 6,
  },
  playlistName: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  playlistMeta: {
    color: colors.textSecondary,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },
  createPlaylistButton: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: colors.accent,
    borderRadius: 15,
    marginBottom: 20,
  },
  createPlaylistText: {
    color: '#11120B',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    marginBottom: 25,
  },
  backButton: {
    width: 38,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailInfo: {
    flex: 1,
    gap: 5,
  },
  detailEyebrow: {
    color: colors.accent,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  detailTitle: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '900',
  },
  detailMeta: {
    color: colors.textSecondary,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },
  playAllButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedback: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 45,
    gap: 12,
  },
  feedbackText: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: colors.accent,
    borderRadius: 20,
    paddingHorizontal: 19,
    paddingVertical: 11,
    marginTop: 5,
  },
  retryText: {
    color: '#11120B',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 48,
    paddingHorizontal: 25,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDescription: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    padding: 23,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 21,
  },
  modalTitle: {
    color: colors.textPrimary,
    fontSize: 19,
    fontWeight: '900',
    marginBottom: 17,
  },
  modalInput: {
    minHeight: 49,
    borderRadius: 12,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    color: colors.textPrimary,
    fontSize: 12,
    marginBottom: 11,
  },
  descriptionInput: {
    minHeight: 70,
    textAlignVertical: 'top',
    paddingTop: 13,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 11,
    marginTop: 10,
  },
  cancelButton: {
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  cancelText: {
    color: colors.textSecondary,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  saveButton: {
    minWidth: 91,
    minHeight: 42,
    borderRadius: 22,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 17,
  },
  saveText: {
    color: '#11120B',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  addModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalSubtitle: {
    color: colors.textSecondary,
    fontSize: 10,
    marginBottom: 15,
  },
  addPlaylistRow: {
    minHeight: 53,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  addPlaylistName: {
    color: colors.textPrimary,
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
  },
  cancelFullButton: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 8,
  },
  pressed: {
    opacity: 0.65,
  },
});
