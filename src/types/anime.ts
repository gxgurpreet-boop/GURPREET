// src/types/anime.ts

export interface AnimeEpisode {
  id: string;
  anime_id: string;
  episode_number: number;
  title: string;
  description: string;
  duration: string;
  thumbnail_url: string;
  stream_url: string;
  provider: string;
  created_at: string;
}

export interface Anime {
  id: string;
  title: string;
  slug: string;
  description: string;
  poster_url: string;
  banner_url: string;
  genres: string[];
  status: 'ongoing' | 'completed' | 'upcoming';
  season: string;
  year: number;
  rating: string;
  provider: string;
  external_id: string;
  created_at: string;
  updated_at: string;
  episodes?: AnimeEpisode[];
  episodes_count?: number;
  is_bookmarked?: boolean;
  is_liked?: boolean;
  user_rating?: number;
}

export interface WatchProgress {
  id: string;
  user_id: string;
  anime_id: string;
  episode_id: string;
  progress_seconds: number;
  completed: boolean;
  updated_at: string;
  anime?: Anime;
  episode?: AnimeEpisode;
}
