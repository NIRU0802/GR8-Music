import React from 'react';

import { MiniPlayer } from '../../home/components/MiniPlayer';
import { usePlayback } from '../context/PlaybackContext';

interface PlaybackMiniPlayerProps {
  onOpenPlayer?: () => void;
  onOpenQueue?: () => void;
}

export function PlaybackMiniPlayer({
  onOpenPlayer,
  onOpenQueue,
}: PlaybackMiniPlayerProps) {
  const {
    currentTrack,
    isPlaying,
    togglePlayback,
  } = usePlayback();

  return (
    <MiniPlayer
      title={currentTrack?.title ?? 'Nothing playing'}
      artist={currentTrack?.artist ?? 'Choose a track to begin'}
      artworkUrl={currentTrack?.artworkUrl}
      isPlaying={isPlaying}
      onTogglePlayback={currentTrack ? togglePlayback : undefined}
      onOpenPlayer={currentTrack ? onOpenPlayer : undefined}
      onQueuePress={currentTrack ? onOpenQueue : undefined}
    />
  );
}
