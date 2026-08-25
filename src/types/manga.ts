// src/types/manga.ts
import { MangaStatus, ContentRating, ChapterStatus } from './database';
import { UserProfile } from './user';

export interface Genre {
  id: string;
  name: string;
  slug: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface ChapterPage {
  id: string;
  chapter_id: string;
  page_number: number;
  image_path: string;
  image_url: string;
  created_at: string;
}

export interface Chapter {
  id: string;
  manga_id: string;
  chapter_number: number;
  title: string;
  slug: string;
  description: string;
  status: ChapterStatus;
  published_at: string | null;
  scheduled_at: string | null;
  views: number;
  created_at: string;
  updated_at: string;
  pages_count?: number;
  pages?: ChapterPage[];
}

export interface Manga {
  id: string;
  creator_id: string;
  title: string;
  slug: string;
  alternative_title: string;
  description: string;
  cover_url: string;
  banner_url: string;
  status: MangaStatus;
  language: string;
  content_rating: ContentRating;
  views: number;
  likes_count: number;
  followers_count: number;
  rating_average: number;
  rating_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  creator?: UserProfile;
  genres?: Genre[];
  tags?: Tag[];
  chapters_count?: number;
  latest_chapter?: Chapter;
  first_chapter?: Chapter;
  is_bookmarked?: boolean;
  is_liked?: boolean;
  user_rating?: number;
}

export interface ReadingProgress {
  id: string;
  user_id: string;
  manga_id: string;
  chapter_id: string;
  page_number: number;
  progress_percent: number;
  last_read_at: string;
  manga?: Manga;
  chapter?: Chapter;
}

export interface Comment {
  id: string;
  user_id: string;
  target_type: 'manga' | 'chapter' | 'book' | 'anime';
  target_id: string;
  parent_id: string | null;
  content: string;
  likes_count: number;
  created_at: string;
  updated_at: string;
  user?: UserProfile;
  replies?: Comment[];
  is_liked?: boolean;
}
