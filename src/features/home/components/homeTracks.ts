export interface HomeTrack {
  id: string;
  title: string;
  artist: string;
  image: string;
  duration: string;
}

export const homeTracks: HomeTrack[] = [
  {
    id: '1',
    title: 'Midnight City',
    artist: 'M83',
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300',
    duration: '4:03',
  },
  {
    id: '2',
    title: 'After Dark',
    artist: 'Mr.Kitty',
    image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=300',
    duration: '4:17',
  },
  {
    id: '3',
    title: 'The Less I Know',
    artist: 'Tame Impala',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300',
    duration: '3:36',
  },
];
