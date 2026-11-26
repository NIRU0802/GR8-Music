import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';

export interface PlaybackTrack {
  id: string;
  title: string;
  artist: string;
  artworkUrl: string;
  audioUrl: string;
}

export type RepeatMode = 'off' | 'all' | 'one';

interface PlaybackContextValue {
  currentTrack: PlaybackTrack | null;
  queue: PlaybackTrack[];
  isPlaying: boolean;
  isLoading: boolean;
  position: number;
  duration: number;
  error: string | null;
  isShuffled: boolean;
  repeatMode: RepeatMode;
  playTrack: (track: PlaybackTrack, tracks?: PlaybackTrack[]) => void;
  togglePlayback: () => void;
  seekTo: (seconds: number) => Promise<void>;
  nextTrack: () => void;
  previousTrack: () => void;
  selectQueueTrack: (track: PlaybackTrack) => void;
  toggleShuffle: () => void;
  cycleRepeatMode: () => void;
  clearError: () => void;
}

const PlaybackContext = createContext<PlaybackContextValue | undefined>(
  undefined,
);

interface PlaybackProviderProps {
  children: ReactNode;
}

export function PlaybackProvider({ children }: PlaybackProviderProps) {
  const player = useAudioPlayer(null, {
    updateInterval: 500,
  });

  const status = useAudioPlayerStatus(player);

  const [currentTrack, setCurrentTrack] =
    useState<PlaybackTrack | null>(null);

  const [queue, setQueue] = useState<PlaybackTrack[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch((audioError: unknown) => {
      console.warn('GR8TUNE audio configuration failed:', audioError);
    });
  }, []);

  useEffect(() => {
    player.loop = repeatMode === 'one';
  }, [player, repeatMode]);

  const playTrack = useCallback(
    (track: PlaybackTrack, tracks?: PlaybackTrack[]) => {
      const audioUrl = track.audioUrl.trim();

      if (!audioUrl) {
        setError('This track does not have an authorized playable audio source yet.');
        return;
      }

      const nextQueue = tracks?.length ? tracks : [track];

      setError(null);
      setQueue(nextQueue);
      setCurrentTrack(track);

      try {
        player.replace(audioUrl);
        player.play();
      } catch (audioError) {
        setError(
          audioError instanceof Error
            ? audioError.message
            : 'Unable to start audio playback.',
        );
      }
    },
    [player],
  );

  const togglePlayback = useCallback(() => {
    if (!currentTrack) return;

    setError(null);

    try {
      if (status.playing) {
        player.pause();
      } else {
        player.play();
      }
    } catch (audioError) {
      setError(
        audioError instanceof Error
          ? audioError.message
          : 'Unable to change playback state.',
      );
    }
  }, [currentTrack, player, status.playing]);

  const seekTo = useCallback(
    async (seconds: number) => {
      if (
        !Number.isFinite(seconds) ||
        status.duration <= 0 ||
        !status.isLoaded
      ) {
        return;
      }

      const safePosition = Math.min(
        Math.max(seconds, 0),
        status.duration,
      );

      await player.seekTo(safePosition);
    },
    [player, status.duration, status.isLoaded],
  );

  const selectQueueTrack = useCallback(
    (track: PlaybackTrack) => {
      playTrack(track, queue);
    },
    [playTrack, queue],
  );

  const nextTrack = useCallback(() => {
    if (!currentTrack || queue.length === 0) return;

    const currentIndex = queue.findIndex(
      (track) => track.id === currentTrack.id,
    );

    if (currentIndex < 0) return;

    let nextIndex: number;

    if (isShuffled && queue.length > 1) {
      const availableIndices = queue
        .map((_, index) => index)
        .filter((index) => index !== currentIndex);

      nextIndex =
        availableIndices[
          Math.floor(Math.random() * availableIndices.length)
        ];
    } else if (currentIndex < queue.length - 1) {
      nextIndex = currentIndex + 1;
    } else if (repeatMode === 'all') {
      nextIndex = 0;
    } else {
      player.pause();
      return;
    }

    const next = queue[nextIndex];
    if (next) playTrack(next, queue);
  }, [currentTrack, queue, isShuffled, repeatMode, player, playTrack]);

  const previousTrack = useCallback(() => {
    if (!currentTrack || queue.length === 0) return;

    if (status.currentTime > 3) {
      void seekTo(0);
      return;
    }

    const currentIndex = queue.findIndex(
      (track) => track.id === currentTrack.id,
    );

    if (currentIndex < 0) return;

    const previousIndex =
      currentIndex > 0
        ? currentIndex - 1
        : repeatMode === 'all'
          ? queue.length - 1
          : 0;

    const previous = queue[previousIndex];
    if (previous) playTrack(previous, queue);
  }, [
    currentTrack,
    queue,
    status.currentTime,
    repeatMode,
    seekTo,
    playTrack,
  ]);

  const toggleShuffle = useCallback(() => {
    setIsShuffled((value) => !value);
  }, []);

  const cycleRepeatMode = useCallback(() => {
    setRepeatMode((mode) => {
      if (mode === 'off') return 'all';
      if (mode === 'all') return 'one';
      return 'off';
    });
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = useMemo<PlaybackContextValue>(
    () => ({
      currentTrack,
      queue,
      isPlaying: status.playing,
      isLoading: Boolean(currentTrack) && !status.isLoaded,
      position: status.currentTime,
      duration: status.duration,
      error: error ?? status.error ?? null,
      isShuffled,
      repeatMode,
      playTrack,
      togglePlayback,
      seekTo,
      nextTrack,
      previousTrack,
      selectQueueTrack,
      toggleShuffle,
      cycleRepeatMode,
      clearError,
    }),
    [
      currentTrack,
      queue,
      status.playing,
      status.isLoaded,
      status.currentTime,
      status.duration,
      status.error,
      error,
      isShuffled,
      repeatMode,
      playTrack,
      togglePlayback,
      seekTo,
      nextTrack,
      previousTrack,
      selectQueueTrack,
      toggleShuffle,
      cycleRepeatMode,
      clearError,
    ],
  );

  return (
    <PlaybackContext.Provider value={value}>
      {children}
    </PlaybackContext.Provider>
  );
}

export function usePlayback(): PlaybackContextValue {
  const context = useContext(PlaybackContext);

  if (!context) {
    throw new Error('usePlayback must be used inside a PlaybackProvider.');
  }

  return context;
}
