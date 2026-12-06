import type { AnalyticsGenre, KnownAnalyticsGenre } from '@/lib/analytics';


const knownGenres = {
  Drama: true,
  Crime: true,
  Thriller: true,
  Action: true,
  Adventure: true,
  Anime: true,
  Children: true,
  Comedy: true,
  DIY: true,
  Espionage: true,
  Family: true,
  Fantasy: true,
  Food: true,
  History: true,
  Horror: true,
  Legal: true,
  Medical: true,
  Music: true,
  Mystery: true,
  Nature: true,
  Romance: true,
  'Science-Fiction': true,
  Sports: true,
  Supernatural: true,
  Travel: true,
  War: true,
  Western: true,
  Adult: true,
} satisfies Record<KnownAnalyticsGenre, true>;

export function getAnalyticsGenre(value: string): AnalyticsGenre {
  if (!value) {
    return 'all';
  }

  return Object.hasOwn(knownGenres, value) ? (value as keyof typeof knownGenres) : 'other';
}
