// src/types/books.ts
import { MangaStatus } from './database';
import { UserProfile } from './user';

export interface BookChapter {
  id: string;
  book_id: string;
  chapter_number: number;
  title: string;
  slug?: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Book {
  id: string;
  creator_id: string;
  title: string;
  slug: string;
  description: string;
  cover_url: string;
  author_name: string;
  language: string;
  status: MangaStatus;
  views: number;
  rating_average: number;
  rating_count: number;
  created_at: string;
  updated_at: string;
  creator?: UserProfile;
  chapters?: BookChapter[];
  chapters_count?: number;
  is_bookmarked?: boolean;
  is_liked?: boolean;
  user_rating?: number;
}
