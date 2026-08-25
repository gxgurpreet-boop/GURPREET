// src/types/database.ts
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'reader' | 'creator' | 'moderator' | 'admin';
export type MangaStatus = 'draft' | 'ongoing' | 'completed' | 'hiatus';
export type ChapterStatus = 'draft' | 'scheduled' | 'published';
export type ContentRating = 'everyone' | 'teen' | 'mature';
export type ContentType = 'manga' | 'book' | 'anime';
export type ReportStatus = 'pending' | 'reviewed' | 'resolved' | 'rejected';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string;
          bio: string;
          avatar_url: string;
          banner_url: string;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name: string;
          bio?: string;
          avatar_url?: string;
          banner_url?: string;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          display_name?: string;
          bio?: string;
          avatar_url?: string;
          banner_url?: string;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
      };
      genres: {
        Row: {
          id: string;
          name: string;
          slug: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
        };
      };
      tags: {
        Row: {
          id: string;
          name: string;
          slug: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
        };
      };
      manga: {
        Row: {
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
        };
        Insert: {
          id?: string;
          creator_id: string;
          title: string;
          slug: string;
          alternative_title?: string;
          description: string;
          cover_url: string;
          banner_url?: string;
          status?: MangaStatus;
          language?: string;
          content_rating?: ContentRating;
          views?: number;
          likes_count?: number;
          followers_count?: number;
          rating_average?: number;
          rating_count?: number;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          creator_id?: string;
          title?: string;
          slug?: string;
          alternative_title?: string;
          description?: string;
          cover_url?: string;
          banner_url?: string;
          status?: MangaStatus;
          language?: string;
          content_rating?: ContentRating;
          views?: number;
          likes_count?: number;
          followers_count?: number;
          rating_average?: number;
          rating_count?: number;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      chapters: {
        Row: {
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
        };
        Insert: {
          id?: string;
          manga_id: string;
          chapter_number: number;
          title?: string;
          slug: string;
          description?: string;
          status?: ChapterStatus;
          published_at?: string | null;
          scheduled_at?: string | null;
          views?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          manga_id?: string;
          chapter_number?: number;
          title?: string;
          slug?: string;
          description?: string;
          status?: ChapterStatus;
          published_at?: string | null;
          scheduled_at?: string | null;
          views?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      chapter_pages: {
        Row: {
          id: string;
          chapter_id: string;
          page_number: number;
          image_path: string;
          image_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          chapter_id: string;
          page_number: number;
          image_path: string;
          image_url: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          chapter_id?: string;
          page_number?: number;
          image_path?: string;
          image_url?: string;
          created_at?: string;
        };
      };
      books: {
        Row: {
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
        };
        Insert: {
          id?: string;
          creator_id: string;
          title: string;
          slug: string;
          description: string;
          cover_url: string;
          author_name: string;
          language?: string;
          status?: MangaStatus;
          views?: number;
          rating_average?: number;
          rating_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          creator_id?: string;
          title?: string;
          slug?: string;
          description?: string;
          cover_url?: string;
          author_name?: string;
          language?: string;
          status?: MangaStatus;
          views?: number;
          rating_average?: number;
          rating_count?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      book_chapters: {
        Row: {
          id: string;
          book_id: string;
          chapter_number: number;
          title: string;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          book_id: string;
          chapter_number: number;
          title: string;
          content: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          book_id?: string;
          chapter_number?: number;
          title?: string;
          content?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      anime: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string;
          poster_url: string;
          banner_url: string;
          genres: string[];
          status: string;
          season: string;
          year: number;
          rating: string;
          provider: string;
          external_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          description: string;
          poster_url: string;
          banner_url?: string;
          genres?: string[];
          status?: string;
          season?: string;
          year?: number;
          rating?: string;
          provider?: string;
          external_id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string;
          poster_url?: string;
          banner_url?: string;
          genres?: string[];
          status?: string;
          season?: string;
          year?: number;
          rating?: string;
          provider?: string;
          external_id?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      anime_episodes: {
        Row: {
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
        };
        Insert: {
          id?: string;
          anime_id: string;
          episode_number: number;
          title: string;
          description?: string;
          duration?: string;
          thumbnail_url?: string;
          stream_url: string;
          provider?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          anime_id?: string;
          episode_number?: number;
          title?: string;
          description?: string;
          duration?: string;
          thumbnail_url?: string;
          stream_url?: string;
          provider?: string;
          created_at?: string;
        };
      };
      bookmarks: {
        Row: {
          id: string;
          user_id: string;
          content_type: ContentType;
          content_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          content_type: ContentType;
          content_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          content_type?: ContentType;
          content_id?: string;
          created_at?: string;
        };
      };
      reading_progress: {
        Row: {
          id: string;
          user_id: string;
          manga_id: string;
          chapter_id: string;
          page_number: number;
          progress_percent: number;
          last_read_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          manga_id: string;
          chapter_id: string;
          page_number?: number;
          progress_percent?: number;
          last_read_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          manga_id?: string;
          chapter_id?: string;
          page_number?: number;
          progress_percent?: number;
          last_read_at?: string;
        };
      };
      watch_progress: {
        Row: {
          id: string;
          user_id: string;
          anime_id: string;
          episode_id: string;
          progress_seconds: number;
          completed: boolean;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          anime_id: string;
          episode_id: string;
          progress_seconds?: number;
          completed?: boolean;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          anime_id?: string;
          episode_id?: string;
          progress_seconds?: number;
          completed?: boolean;
          updated_at?: string;
        };
      };
      follows: {
        Row: {
          id: string;
          user_id: string;
          target_type: 'creator' | 'manga';
          target_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          target_type: 'creator' | 'manga';
          target_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          target_type?: 'creator' | 'manga';
          target_id?: string;
          created_at?: string;
        };
      };
      likes: {
        Row: {
          id: string;
          user_id: string;
          target_type: 'manga' | 'chapter' | 'book' | 'anime' | 'comment';
          target_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          target_type: 'manga' | 'chapter' | 'book' | 'anime' | 'comment';
          target_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          target_type?: 'manga' | 'chapter' | 'book' | 'anime' | 'comment';
          target_id?: string;
          created_at?: string;
        };
      };
      ratings: {
        Row: {
          id: string;
          user_id: string;
          target_type: ContentType;
          target_id: string;
          rating: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          target_type: ContentType;
          target_id: string;
          rating: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          target_type?: ContentType;
          target_id?: string;
          rating?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      comments: {
        Row: {
          id: string;
          user_id: string;
          target_type: 'manga' | 'chapter' | 'book' | 'anime';
          target_id: string;
          parent_id: string | null;
          content: string;
          likes_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          target_type: 'manga' | 'chapter' | 'book' | 'anime';
          target_id: string;
          parent_id?: string | null;
          content: string;
          likes_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          target_type?: 'manga' | 'chapter' | 'book' | 'anime';
          target_id?: string;
          parent_id?: string | null;
          content?: string;
          likes_count?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          message: string;
          link: string;
          read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          message: string;
          link?: string;
          read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          title?: string;
          message?: string;
          link?: string;
          read?: boolean;
          created_at?: string;
        };
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string;
          target_type: string;
          target_id: string;
          reason: string;
          description: string;
          status: ReportStatus;
          reviewed_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          reporter_id: string;
          target_type: string;
          target_id: string;
          reason: string;
          description?: string;
          status?: ReportStatus;
          reviewed_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          reporter_id?: string;
          target_type?: string;
          target_id?: string;
          reason?: string;
          description?: string;
          status?: ReportStatus;
          reviewed_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}
