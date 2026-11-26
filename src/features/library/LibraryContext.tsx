import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import type {
  LibraryTrack,
  LibraryTrackRecord,
  PlaybackHistoryRecord,
  Playlist,
  PlaylistTrackRecord,
} from './types';

import {
  addFavorite,
  addTrackToPlaylist,
  clearPlaybackHistory,
  createPlaylist as createPlaylistInDatabase,
  deletePlaylist as deletePlaylistFromDatabase,
  getFavoriteTracks,
  getPlaybackHistory,
  getPlaylistTracks,
  getPlaylists,
  initializeLibraryDatabase,
  recordPlayback,
  removeFavorite,
  removeTrackFromPlaylist,
  renamePlaylist as renamePlaylistInDatabase,
} from './services/libraryDatabase';

interface LibraryContextValue {
  favorites: LibraryTrackRecord[];
  playlists: Playlist[];
  recentlyPlayed: PlaybackHistoryRecord[];
  isLoading: boolean;
  error: string | null;
  refreshLibrary: () => Promise<void>;
  isFavorite: (trackId: string) => boolean;
  toggleFavorite: (track: LibraryTrack) => Promise<void>;
  createPlaylist: (name: string, description?: string) => Promise<number>;
  renamePlaylist: (
    playlistId: number,
    name: string,
    description?: string,
  ) => Promise<void>;
  deletePlaylist: (playlistId: number) => Promise<void>;
  addToPlaylist: (
    playlistId: number,
    track: LibraryTrack,
  ) => Promise<void>;
  removeFromPlaylist: (
    playlistId: number,
    trackId: string,
  ) => Promise<void>;
  loadPlaylistTracks: (
    playlistId: number,
  ) => Promise<PlaylistTrackRecord[]>;
  recordTrackPlayback: (track: LibraryTrack) => Promise<void>;
  clearHistory: () => Promise<void>;
}

const LibraryContext = createContext<LibraryContextValue | undefined>(
  undefined,
);

interface LibraryProviderProps {
  children: ReactNode;
}

export function LibraryProvider({
  children,
}: LibraryProviderProps) {
  const [favorites, setFavorites] = useState<LibraryTrackRecord[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState<
    PlaybackHistoryRecord[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshLibrary = useCallback(async () => {
    try {
      const [favoriteTracks, playlistItems, history] = await Promise.all([
        getFavoriteTracks(),
        getPlaylists(),
        getPlaybackHistory(50),
      ]);

      setFavorites(favoriteTracks);
      setPlaylists(playlistItems);
      setRecentlyPlayed(history);
      setError(null);
    } catch (refreshError) {
      const message =
        refreshError instanceof Error
          ? refreshError.message
          : 'Unable to load your music library.';

      setError(message);
      throw refreshError;
    }
  }, []);

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        await initializeLibraryDatabase();

        const [favoriteTracks, playlistItems, history] = await Promise.all([
          getFavoriteTracks(),
          getPlaylists(),
          getPlaybackHistory(50),
        ]);

        if (!active) return;

        setFavorites(favoriteTracks);
        setPlaylists(playlistItems);
        setRecentlyPlayed(history);
        setError(null);
      } catch (initializationError) {
        if (!active) return;

        setError(
          initializationError instanceof Error
            ? initializationError.message
            : 'Unable to initialize your music library.',
        );
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  const isFavorite = useCallback(
    (trackId: string) =>
      favorites.some((track) => track.id === trackId),
    [favorites],
  );

  const toggleFavorite = useCallback(
    async (track: LibraryTrack) => {
      if (favorites.some((item) => item.id === track.id)) {
        await removeFavorite(track.id);
      } else {
        await addFavorite(track);
      }

      await refreshLibrary();
    },
    [favorites, refreshLibrary],
  );

  const createPlaylist = useCallback(
    async (name: string, description = '') => {
      const playlistId = await createPlaylistInDatabase(
        name,
        description,
      );

      await refreshLibrary();
      return playlistId;
    },
    [refreshLibrary],
  );

  const renamePlaylist = useCallback(
    async (
      playlistId: number,
      name: string,
      description = '',
    ) => {
      await renamePlaylistInDatabase(
        playlistId,
        name,
        description,
      );

      await refreshLibrary();
    },
    [refreshLibrary],
  );

  const deletePlaylist = useCallback(
    async (playlistId: number) => {
      await deletePlaylistFromDatabase(playlistId);
      await refreshLibrary();
    },
    [refreshLibrary],
  );

  const addToPlaylist = useCallback(
    async (playlistId: number, track: LibraryTrack) => {
      await addTrackToPlaylist(playlistId, track);
      await refreshLibrary();
    },
    [refreshLibrary],
  );

  const removeFromPlaylist = useCallback(
    async (playlistId: number, trackId: string) => {
      await removeTrackFromPlaylist(playlistId, trackId);
      await refreshLibrary();
    },
    [refreshLibrary],
  );

  const loadPlaylistTracks = useCallback(
    async (playlistId: number) => getPlaylistTracks(playlistId),
    [],
  );

  const recordTrackPlayback = useCallback(
    async (track: LibraryTrack) => {
      await recordPlayback(track);
      await refreshLibrary();
    },
    [refreshLibrary],
  );

  const clearHistory = useCallback(async () => {
    await clearPlaybackHistory();
    await refreshLibrary();
  }, [refreshLibrary]);

  const value = useMemo<LibraryContextValue>(
    () => ({
      favorites,
      playlists,
      recentlyPlayed,
      isLoading,
      error,
      refreshLibrary,
      isFavorite,
      toggleFavorite,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addToPlaylist,
      removeFromPlaylist,
      loadPlaylistTracks,
      recordTrackPlayback,
      clearHistory,
    }),
    [
      favorites,
      playlists,
      recentlyPlayed,
      isLoading,
      error,
      refreshLibrary,
      isFavorite,
      toggleFavorite,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addToPlaylist,
      removeFromPlaylist,
      loadPlaylistTracks,
      recordTrackPlayback,
      clearHistory,
    ],
  );

  return (
    <LibraryContext.Provider value={value}>
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary(): LibraryContextValue {
  const context = useContext(LibraryContext);

  if (!context) {
    throw new Error(
      'useLibrary must be used inside a LibraryProvider.',
    );
  }

  return context;
}
