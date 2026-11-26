# GR8 Music

**Your sound. Your world.**

GR8 Music is an Android-first music player built with React Native, Expo, and TypeScript.

The application combines online music discovery, playback, a personal music library, favorites, playlists, and listening history in one experience.

The project is designed around a guest-first experience, local data persistence, and provider-independent music integrations.

---

## Project Status

**Status:** Active development

**Current platform:** Android

**Future platform:** iOS

### Implemented Features

- Home screen and music discovery interface
- Jamendo music search integration
- Online track playback
- Mini-player and full-screen player
- Play, pause, previous, and next controls
- Playback progress and seeking
- Queue display and track selection
- Shuffle playback
- Repeat Off, Repeat All, and Repeat One
- SQLite database foundation
- Favorites data management
- Playlist data management
- Recently played history data management
- Library screen integration

Features are subject to ongoing physical-device validation.

### Development Roadmap

- Validate complete library workflows on Android
- Verify data persistence across app restarts
- Complete playlist management and track reordering
- Resolve and validate Android native builds
- Improve playback reliability and error handling
- Evaluate additional legitimate music providers
- Verify music licensing and attribution requirements
- Prepare production application identity
- Implement and validate iOS support

---

## Technology Stack

| Area | Technology |
|---|---|
| Mobile framework | React Native |
| Development platform | Expo SDK 58 |
| Language | TypeScript |
| UI | React Native |
| Audio playback | expo-audio |
| Local database | expo-sqlite |
| Asset management | expo-asset |
| Icons | Expo Vector Icons |
| Android build | Gradle |
| Package manager | npm |

---

## Project Architecture

The application follows a feature-oriented architecture.

```text
mobile/
├── App.tsx
├── app.json
├── package.json
├── package-lock.json
├── README.md
├── assets/
└── src/
    ├── components/
    │   ├── common/
    │   └── layout/
    ├── features/
    │   ├── discovery/
    │   │   ├── screens/
    │   │   └── services/
    │   ├── home/
    │   │   └── components/
    │   ├── library/
    │   │   ├── screens/
    │   │   ├── services/
    │   │   ├── LibraryContext.tsx
    │   │   └── types.ts
    │   └── player/
    │       ├── components/
    │       ├── context/
    │       └── screens/
    └── theme/
```

### Discovery and Music Providers

Music providers are integrated through dedicated service modules.

The current music discovery integration uses Jamendo.

The application is designed to keep provider-specific API logic separate from the playback interface. Additional providers may be evaluated independently.

### Local Database

GR8 Music uses SQLite for on-device library metadata and playback information.

The database includes:

- `library_tracks`
- `favorites`
- `playlists`
- `playlist_tracks`
- `playback_history`

The application stores track metadata and audio references rather than maintaining downloaded copies of streamed music files.

Stored streaming URLs may expire or become unavailable depending on the provider.

---

## Requirements

For Android development:

- Windows, macOS, or Linux
- Node.js 22 or a compatible supported version
- npm
- Java Development Kit 17
- Android Studio
- Android SDK
- Android Platform Tools
- Android device or emulator

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/NIRU0802/GR8-Music.git
cd GR8-Music
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

```env
EXPO_PUBLIC_JAMENDO_CLIENT_ID=YOUR_JAMENDO_CLIENT_ID
```

Replace the example value with your own authorized Jamendo application Client ID.

Never commit `.env` files, private credentials, client secrets, access tokens, or other sensitive values.

Expo public environment variables are embedded in the application bundle. Never put private secrets in variables prefixed with `EXPO_PUBLIC_`.

### 4. Start the Development Server

```bash
npx expo start --clear
```

For an installed native development client:

```bash
npx expo start --dev-client --clear
```

### 5. Run on Android

```bash
npx expo run:android
```

Alternatively, build a debug APK through Gradle:

```powershell
cd android
.\gradlew.bat :app:assembleDebug
```

Expected APK location:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

### 6. TypeScript Validation

```bash
npx tsc --noEmit
```

---

## Environment Variables

| Variable | Description |
|---|---|
| `EXPO_PUBLIC_JAMENDO_CLIENT_ID` | Public Jamendo application Client ID |

Keep private credentials outside the repository.

---

## Music Licensing and Provider Compliance

GR8 Music aims to integrate legitimate music sources and authorized playback services.

A free API does not automatically grant permission to redistribute, download, commercially stream, or otherwise use every available track.

Before enabling a provider in production, verify:

- Provider API terms
- Track-specific music licenses
- Streaming and embedding permissions
- Attribution requirements
- Commercial-use permissions
- Geographic restrictions
- Provider branding and API requirements

GR8 Music does not intend to bypass subscription restrictions, advertisements, DRM, or access controls.

---

## Privacy and Data

The application is being developed with a guest-first approach.

The local library uses SQLite for on-device metadata and listening history.

Any future accounts, synchronization, analytics, or cloud functionality will require separate privacy and security considerations.

---

## Development Principles

- Prefer free and open-source tools where practical.
- Avoid mandatory paid APIs and infrastructure.
- Keep music provider integrations modular.
- Keep local library data separate from provider services.
- Avoid unnecessary storage of streamed audio files.
- Preserve a reliable playback experience.
- Verify music licensing before production distribution.
- Validate features on real Android devices.

---

## Repository

GitHub:

https://github.com/NIRU0802/GR8-Music

---

## License

No open-source license has been declared yet.

All rights remain with their respective owners unless a license is explicitly added to this repository.
