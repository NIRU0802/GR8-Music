const JAMENDO_API_URL = 'https://api.jamendo.com/v3.0/tracks/';

// Jamendo documents this read-only ID for API testing.
// Replace it with GR8TUNE's own developer client ID before release.
const JAMENDO_CLIENT_ID =
  process.env.EXPO_PUBLIC_JAMENDO_CLIENT_ID || '709fa152';

export interface JamendoTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  duration: number;
  streamUrl: string | null;
  licenseUrl: string;
  canStreamInApp: boolean;
  provider: 'jamendo';
}

interface JamendoApiTrack {
  id: string;
  name: string;
  artist_name: string;
  album_name?: string;
  image?: string;
  duration: number | string;
  audio?: string;
  license_ccurl?: string;
}

interface JamendoApiResponse {
  headers?: {
    status?: string;
    code?: number;
    error_message?: string;
    results_count?: number;
  };
  results?: JamendoApiTrack[];
}

function isAllowedLicense(licenseUrl: string): boolean {
  try {
    const license = new URL(licenseUrl);

    if (
      !['http:', 'https:'].includes(license.protocol) ||
      license.hostname !== 'creativecommons.org'
    ) {
      return false;
    }

    const segments = license.pathname
      .toLowerCase()
      .split('/')
      .filter(Boolean);

    const licensesIndex = segments.indexOf('licenses');

    if (licensesIndex !== -1) {
      const licenseType = segments[licensesIndex + 1];

      return licenseType === 'by' || licenseType === 'by-sa';
    }

    const publicDomainIndex = segments.indexOf('publicdomain');

    return (
      publicDomainIndex !== -1 &&
      segments[publicDomainIndex + 1] === 'zero'
    );
  } catch {
    return false;
  }
}

function mapTrack(track: JamendoApiTrack): JamendoTrack {
  const licenseUrl = track.license_ccurl ?? '';
  const streamUrl =
    typeof track.audio === 'string' && track.audio.startsWith('https://')
      ? track.audio
      : null;

  return {
    id: track.id,
    title: track.name,
    artist: track.artist_name,
    album: track.album_name ?? '',
    artworkUrl: track.image ?? '',
    duration: Number(track.duration) || 0,
    streamUrl,
    licenseUrl,
    canStreamInApp:
      Boolean(streamUrl) && isAllowedLicense(licenseUrl),
    provider: 'jamendo',
  };
}

export async function searchJamendoTracks(
  query: string,
  limit = 25,
): Promise<JamendoTrack[]> {
  const normalizedQuery = query.trim();

  if (!normalizedQuery) {
    return [];
  }

  if (!JAMENDO_CLIENT_ID) {
    throw new Error('Jamendo client ID is not configured.');
  }

  const params = new URLSearchParams({
    client_id: JAMENDO_CLIENT_ID,
    format: 'json',
    search: normalizedQuery,
    limit: String(Math.min(Math.max(limit, 1), 50)),
    audioformat: 'mp32',
    imagesize: '300',
    include: 'licenses',
  });

  const response = await fetch(`${JAMENDO_API_URL}?${params.toString()}`);

  if (!response.ok) {
    throw new Error(
      `Jamendo request failed with HTTP ${response.status}.`,
    );
  }

  const data = (await response.json()) as JamendoApiResponse;

  if (data.headers?.status !== 'success') {
    throw new Error(
      data.headers?.error_message || 'Jamendo returned an API error.',
    );
  }

  return (data.results ?? []).map(mapTrack);
}
