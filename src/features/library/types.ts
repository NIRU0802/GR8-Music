import type { PlaybackTrack } from '../player/context/PlaybackContext';

export interface LibraryTrack extends PlaybackTrack {
  provider?: string;
  duration?: number;
}

export interface Playlist {
  id: number;
  name: string;
  description: string;
  trackCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface LibraryTrackRecord extends LibraryTrack {
  savedAt: string;
}

export interface PlaybackHistoryRecord extends LibraryTrack {
  historyId: number;
  playedAt: string;
}

export interface PlaylistTrackRecord extends LibraryTrack {
  position: number;
  addedAt: string;
}
