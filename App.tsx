import { PlaybackProvider } from './src/features/player/context/PlaybackContext';
import { PlaybackMiniPlayer } from './src/features/player/components/PlaybackMiniPlayer';
import { PlayerScreen } from './src/features/player/screens/PlayerScreen';
import { usePlayback } from './src/features/player/context/PlaybackContext';
import { DiscoveryScreen } from './src/features/discovery/screens/DiscoveryScreen';
import type { JamendoTrack } from './src/features/discovery/services/jamendoApi';
import type { PlaybackTrack } from './src/features/player/context/PlaybackContext';
import { useEffect, useState } from 'react';
import { LibraryProvider, useLibrary } from './src/features/library/LibraryContext';
import { LibraryScreen } from './src/features/library/screens/LibraryScreen';
import type { LibraryTrack } from './src/features/library/types';
import type { NavigationTab } from './src/features/home/components';

import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  HomeGreeting,
  MiniPlayer,
  BottomNavigation,
  FeaturedCard,
  MoodCard,
  TrackRow,
  SectionHeading,
  HomeHeader,
} from './src/features/home/components';
import { homeTracks } from './src/features/home/components/homeTracks';
import { homeMoods } from './src/features/home/components/homeMoods';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  Image,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

const COLORS = {
  background: '#09090D',
  surface: '#14141B',
  surfaceLight: '#1D1D27',
  primary: '#A78BFA',
  accent: '#D7FF64',
  text: '#F5F3FA',
  muted: '#85838F',
  border: '#25242E',
};

const tracks = homeTracks;

function AppContent() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('home');
  const [playerVisible, setPlayerVisible] = useState(false);
  const [queueInitiallyVisible, setQueueInitiallyVisible] = useState(false);
  const { playTrack, currentTrack } = usePlayback();
  const { recordTrackPlayback } = useLibrary();

  useEffect(() => {
    if (!currentTrack) return;

    void recordTrackPlayback(currentTrack);
  }, [currentTrack, recordTrackPlayback]);

  const handleLibraryTrackPlay = (
    track: LibraryTrack,
    queue: LibraryTrack[],
  ) => {
    playTrack(track, queue);
  };
  const handleTrackPlay = (track: JamendoTrack, discoveredTracks: JamendoTrack[]) => {
    if (!track.streamUrl) {
      return;
    }

    const queue: PlaybackTrack[] = discoveredTracks
      .filter((item) => item.streamUrl)
      .map((item) => ({
        id: `jamendo-${item.id}`,
        title: item.title,
        artist: item.artist,
        artworkUrl: item.artworkUrl,
        audioUrl: item.streamUrl as string,
      }));

    playTrack(
      {
        id: `jamendo-${track.id}`,
        title: track.title,
        artist: track.artist,
        artworkUrl: track.artworkUrl,
        audioUrl: track.streamUrl,
      },
      queue,
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <View style={styles.container}>
        {activeTab === 'search' ? (
          <DiscoveryScreen onTrackPlay={handleTrackPlay} />
        ) : activeTab === 'library' ? (
          <LibraryScreen onTrackPlay={handleLibraryTrackPlay} />
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <HomeHeader />

            <HomeGreeting />

            <FeaturedCard />

            <SectionHeading title="Find your frequency" />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.moodList}
            >
              {homeMoods.map((mood) => (
                <MoodCard
                  key={mood.id}
                  mood={mood}
                  style={{ width: Math.min(124, (width - 55) / 3) }}
                />
              ))}
            </ScrollView>

            <SectionHeading title="Back in rotation" action="VIEW ALL" />

            <View style={styles.trackList}>
              {tracks.map((track, index) => (
                <TrackRow key={track.id} track={track} index={index} />
              ))}
            </View>

            <View style={{ height: 24 }} />
          </ScrollView>
        )}

        <PlaybackMiniPlayer
          onOpenPlayer={() => {
            setQueueInitiallyVisible(false);
            setPlayerVisible(true);
          }}
          onOpenQueue={() => {
            setQueueInitiallyVisible(true);
            setPlayerVisible(true);
          }}
        />

        <PlayerScreen
          visible={playerVisible}
          initialQueueVisible={queueInitiallyVisible}
          onClose={() => setPlayerVisible(false)}
        />

        <BottomNavigation
          activeTab={activeTab}
          onTabPress={(tab) => {
            if (tab === 'home' || tab === 'search' || tab === 'library') {
              setActiveTab(tab);
            }
          }}
        />
      </View>
    </SafeAreaView>
  );
}

function App() {
  return (
    <PlaybackProvider>
      <LibraryProvider>
        <AppContent />
      </LibraryProvider>
    </PlaybackProvider>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
  },
  brand: {
    color: COLORS.text,
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -2,
    marginTop: 3,
  },
  brandAccent: {
    color: COLORS.primary,
  },
  profileButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitial: {
    color: COLORS.accent,
    fontWeight: '800',
    fontSize: 16,
  },
  greeting: {
    marginTop: 32,
    marginBottom: 22,
  },
  greetingText: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: '300',
    letterSpacing: -1.5,
  },
  greetingHighlight: {
    color: COLORS.primary,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1.7,
    marginTop: -3,
  },
  greetingCaption: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 8,
  },
  featuredCard: {
    height: 340,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
    position: 'relative',
  },
  featuredImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  featuredOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(8, 7, 17, 0.48)',
  },
  featuredContent: {
    flex: 1,
    padding: 22,
    justifyContent: 'space-between',
  },
  featuredTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(9, 9, 13, 0.55)',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 30,
    gap: 7,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
  },
  featuredTagText: {
    color: COLORS.text,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  featuredSubtitle: {
    color: COLORS.accent,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2.5,
    marginBottom: 10,
  },
  featuredTitle: {
    color: '#FFFFFF',
    fontSize: 39,
    lineHeight: 43,
    fontWeight: '900',
    letterSpacing: -1.7,
  },
  featuredDescription: {
    color: '#E2DFE9',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 10,
    maxWidth: 230,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accent,
    paddingHorizontal: 17,
    paddingVertical: 12,
    borderRadius: 30,
    marginTop: 18,
    gap: 15,
  },
  exploreButtonText: {
    color: '#11120B',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  exploreArrow: {
    color: '#11120B',
    fontSize: 15,
    fontWeight: '900',
  },
  featuredCounter: {
    position: 'absolute',
    right: 20,
    top: 24,
  },
  featuredCounterText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 34,
    marginBottom: 16,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  sectionAction: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  moodList: {
    gap: 11,
    paddingRight: 22,
  },
  moodCard: {
    width: Math.min(124, (width - 55) / 3),
    height: 125,
    borderRadius: 17,
    padding: 13,
    justifyContent: 'space-between',
  },
  moodCardPurple: {
    backgroundColor: '#55418B',
  },
  moodCardGreen: {
    backgroundColor: COLORS.accent,
  },
  moodCardBlue: {
    backgroundColor: '#354B75',
  },
  moodCardPink: {
    backgroundColor: '#80506D',
  },
  moodSymbol: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '500',
  },
  moodName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  moodCount: {
    color: '#E1D9F2',
    fontSize: 7,
    fontWeight: '800',
    letterSpacing: 1,
  },
  darkText: {
    color: '#11120B',
  },
  darkMuted: {
    color: '#515B2C',
  },
  trackList: {
    gap: 17,
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trackIndex: {
    color: COLORS.muted,
    fontSize: 10,
    width: 18,
    fontWeight: '700',
  },
  trackArtwork: {
    width: 49,
    height: 49,
    borderRadius: 11,
    backgroundColor: COLORS.surfaceLight,
  },
  trackInfo: {
    flex: 1,
    gap: 5,
  },
  trackTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  trackArtist: {
    color: COLORS.muted,
    fontSize: 10,
  },
  trackDuration: {
    color: COLORS.muted,
    fontSize: 10,
  },
  trackMore: {
    color: COLORS.muted,
    fontSize: 14,
    paddingLeft: 5,
  },
  miniPlayer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1B1925',
    marginHorizontal: 12,
    marginBottom: 10,
    borderRadius: 17,
    padding: 10,
    borderWidth: 1,
    borderColor: '#393044',
    gap: 11,
  },
  miniArtwork: {
    width: 43,
    height: 43,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceLight,
  },
  miniInfo: {
    flex: 1,
    gap: 4,
  },
  miniTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
  },
  miniArtist: {
    color: COLORS.muted,
    fontSize: 9,
  },
  miniPlayButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniPlayIcon: {
    color: '#11120B',
    fontSize: 12,
    marginLeft: 2,
  },
  miniQueueButton: {
    paddingHorizontal: 5,
  },
  miniQueueIcon: {
    color: COLORS.text,
    fontSize: 23,
  },
  bottomNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    paddingBottom: 8,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    flex: 1,
  },
  navIcon: {
    color: COLORS.muted,
    fontSize: 21,
  },
  navIconActive: {
    color: COLORS.accent,
    fontSize: 21,
  },
  navText: {
    color: COLORS.muted,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1,
  },
  navTextActive: {
    color: COLORS.accent,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
});

export default App;
