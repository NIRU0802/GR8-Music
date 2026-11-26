import {
  openDatabaseAsync,
  type SQLiteDatabase,
} from 'expo-sqlite';

import type {
  LibraryTrack,
  LibraryTrackRecord,
  PlaybackHistoryRecord,
  Playlist,
  PlaylistTrackRecord,
} from '../types';

let databasePromise: Promise<SQLiteDatabase> | null = null;

async function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync('gr8tune.db');
  }

  const database = await databasePromise;

  await database.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS library_tracks (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      artwork_url TEXT NOT NULL DEFAULT '',
      audio_url TEXT NOT NULL,
      provider TEXT NOT NULL DEFAULT 'unknown',
      duration REAL NOT NULL DEFAULT 0,
      saved_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS favorites (
      track_id TEXT PRIMARY KEY NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (track_id)
        REFERENCES library_tracks(id)
        ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS playlists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS playlist_tracks (
      playlist_id INTEGER NOT NULL,
      track_id TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0,
      added_at TEXT NOT NULL,
      PRIMARY KEY (playlist_id, track_id),
      FOREIGN KEY (playlist_id)
        REFERENCES playlists(id)
        ON DELETE CASCADE,
      FOREIGN KEY (track_id)
        REFERENCES library_tracks(id)
        ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS playback_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      track_id TEXT NOT NULL,
      played_at TEXT NOT NULL,
      FOREIGN KEY (track_id)
        REFERENCES library_tracks(id)
        ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_favorites_created
      ON favorites(created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_playlist_tracks_position
      ON playlist_tracks(playlist_id, position);

    CREATE INDEX IF NOT EXISTS idx_history_played_at
      ON playback_history(played_at DESC);
  `);

  return database;
}

function mapTrack(row: {
  id: string;
  title: string;
  artist: string;
  artwork_url: string;
  audio_url: string;
  provider: string;
  duration: number;
}): LibraryTrack {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    artworkUrl: row.artwork_url,
    audioUrl: row.audio_url,
    provider: row.provider,
    duration: row.duration,
  };
}

async function saveTrack(
  track: LibraryTrack,
): Promise<void> {
  const database = await getDatabase();
  const now = new Date().toISOString();

  await database.runAsync(
    `INSERT INTO library_tracks (
      id, title, artist, artwork_url, audio_url,
      provider, duration, saved_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      artist = excluded.artist,
      artwork_url = excluded.artwork_url,
      audio_url = excluded.audio_url,
      provider = excluded.provider,
      duration = excluded.duration,
      updated_at = excluded.updated_at`,
    track.id,
    track.title,
    track.artist,
    track.artworkUrl ?? '',
    track.audioUrl,
    track.provider ?? 'unknown',
    track.duration ?? 0,
    now,
    now,
  );
}

export async function initializeLibraryDatabase(): Promise<void> {
  await getDatabase();
}

export async function addFavorite(
  track: LibraryTrack,
): Promise<void> {
  const database = await getDatabase();

  await saveTrack(track);

  await database.runAsync(
    `INSERT OR IGNORE INTO favorites (track_id, created_at)
     VALUES (?, ?)`,
    track.id,
    new Date().toISOString(),
  );
}

export async function removeFavorite(
  trackId: string,
): Promise<void> {
  const database = await getDatabase();

  await database.runAsync(
    'DELETE FROM favorites WHERE track_id = ?',
    trackId,
  );
}

export async function isFavorite(
  trackId: string,
): Promise<boolean> {
  const database = await getDatabase();

  const rows = await database.getAllAsync<{ track_id: string }>(
    'SELECT track_id FROM favorites WHERE track_id = ? LIMIT 1',
    trackId,
  );

  return rows.length > 0;
}

export async function getFavoriteTracks(): Promise<LibraryTrackRecord[]> {
  const database = await getDatabase();

  const rows = await database.getAllAsync<{
    id: string;
    title: string;
    artist: string;
    artwork_url: string;
    audio_url: string;
    provider: string;
    duration: number;
    saved_at: string;
  }>(
    `SELECT t.*, f.created_at AS saved_at
     FROM favorites f
     INNER JOIN library_tracks t ON t.id = f.track_id
     ORDER BY f.created_at DESC`,
  );

  return rows.map((row) => ({
    ...mapTrack(row),
    savedAt: row.saved_at,
  }));
}

export async function createPlaylist(
  name: string,
  description = '',
): Promise<number> {
  const normalizedName = name.trim();

  if (!normalizedName) {
    throw new Error('Playlist name cannot be empty.');
  }

  const database = await getDatabase();
  const now = new Date().toISOString();

  const result = await database.runAsync(
    `INSERT INTO playlists (name, description, created_at, updated_at)
     VALUES (?, ?, ?, ?)`,
    normalizedName,
    description.trim(),
    now,
    now,
  );

  return result.lastInsertRowId;
}

export async function getPlaylists(): Promise<Playlist[]> {
  const database = await getDatabase();

  const rows = await database.getAllAsync<{
    id: number;
    name: string;
    description: string;
    track_count: number;
    created_at: string;
    updated_at: string;
  }>(
    `SELECT
       p.id,
       p.name,
       p.description,
       COUNT(pt.track_id) AS track_count,
       p.created_at,
       p.updated_at
     FROM playlists p
     LEFT JOIN playlist_tracks pt ON pt.playlist_id = p.id
     GROUP BY p.id
     ORDER BY p.updated_at DESC`,
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    trackCount: row.track_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export async function renamePlaylist(
  playlistId: number,
  name: string,
  description = '',
): Promise<void> {
  const normalizedName = name.trim();

  if (!normalizedName) {
    throw new Error('Playlist name cannot be empty.');
  }

  const database = await getDatabase();

  await database.runAsync(
    `UPDATE playlists
     SET name = ?, description = ?, updated_at = ?
     WHERE id = ?`,
    normalizedName,
    description.trim(),
    new Date().toISOString(),
    playlistId,
  );
}

export async function deletePlaylist(
  playlistId: number,
): Promise<void> {
  const database = await getDatabase();

  await database.runAsync(
    'DELETE FROM playlists WHERE id = ?',
    playlistId,
  );
}

export async function addTrackToPlaylist(
  playlistId: number,
  track: LibraryTrack,
): Promise<void> {
  const database = await getDatabase();

  await saveTrack(track);

  const rows = await database.getAllAsync<{ next_position: number }>(
    `SELECT COALESCE(MAX(position), -1) + 1 AS next_position
     FROM playlist_tracks
     WHERE playlist_id = ?`,
    playlistId,
  );

  const nextPosition = rows[0]?.next_position ?? 0;

  await database.runAsync(
    `INSERT OR IGNORE INTO playlist_tracks (
      playlist_id, track_id, position, added_at
    ) VALUES (?, ?, ?, ?)`,
    playlistId,
    track.id,
    nextPosition,
    new Date().toISOString(),
  );

  await database.runAsync(
    'UPDATE playlists SET updated_at = ? WHERE id = ?',
    new Date().toISOString(),
    playlistId,
  );
}

export async function removeTrackFromPlaylist(
  playlistId: number,
  trackId: string,
): Promise<void> {
  const database = await getDatabase();

  await database.runAsync(
    `DELETE FROM playlist_tracks
     WHERE playlist_id = ? AND track_id = ?`,
    playlistId,
    trackId,
  );

  await database.runAsync(
    'UPDATE playlists SET updated_at = ? WHERE id = ?',
    new Date().toISOString(),
    playlistId,
  );
}

export async function getPlaylistTracks(
  playlistId: number,
): Promise<PlaylistTrackRecord[]> {
  const database = await getDatabase();

  const rows = await database.getAllAsync<{
    id: string;
    title: string;
    artist: string;
    artwork_url: string;
    audio_url: string;
    provider: string;
    duration: number;
    position: number;
    added_at: string;
  }>(
    `SELECT t.*, pt.position, pt.added_at
     FROM playlist_tracks pt
     INNER JOIN library_tracks t ON t.id = pt.track_id
     WHERE pt.playlist_id = ?
     ORDER BY pt.position ASC, pt.added_at ASC`,
    playlistId,
  );

  return rows.map((row) => ({
    ...mapTrack(row),
    position: row.position,
    addedAt: row.added_at,
  }));
}

export async function recordPlayback(
  track: LibraryTrack,
): Promise<void> {
  const database = await getDatabase();

  await saveTrack(track);

  await database.runAsync(
    `INSERT INTO playback_history (track_id, played_at)
     VALUES (?, ?)`,
    track.id,
    new Date().toISOString(),
  );
}

export async function getPlaybackHistory(
  limit = 50,
): Promise<PlaybackHistoryRecord[]> {
  const database = await getDatabase();
  const safeLimit = Math.min(Math.max(Math.floor(limit), 1), 200);

  const rows = await database.getAllAsync<{
    history_id: number;
    id: string;
    title: string;
    artist: string;
    artwork_url: string;
    audio_url: string;
    provider: string;
    duration: number;
    played_at: string;
  }>(
    `SELECT
       h.id AS history_id,
       t.*,
       h.played_at
     FROM playback_history h
     INNER JOIN library_tracks t ON t.id = h.track_id
     ORDER BY h.played_at DESC
     LIMIT ?`,
    safeLimit,
  );

  return rows.map((row) => ({
    ...mapTrack(row),
    historyId: row.history_id,
    playedAt: row.played_at,
  }));
}

export async function clearPlaybackHistory(): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM playback_history');
}
