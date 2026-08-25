// src/types/user.ts
import { UserRole } from './database';

export interface UserProfile {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string;
  banner_url: string;
  website?: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
  followers_count?: number;
  following_count?: number;
  is_following?: boolean;
}

export interface UserNotification {
  id: string;
  user_id: string;
  type: 'chapter' | 'follow' | 'like' | 'comment' | 'system' | 'publish';
  title: string;
  message: string;
  link: string;
  read: boolean;
  created_at: string;
}

export interface BookmarkItem {
  id: string;
  user_id: string;
  content_type: 'manga' | 'book' | 'anime';
  content_id: string;
  created_at: string;
  content?: {
    id: string;
    title: string;
    slug: string;
    cover_url?: string;
    poster_url?: string;
    creator_name?: string;
    rating_average?: number;
    genres?: string[];
  };
}

export interface UserReport {
  id: string;
  reporter_id: string;
  reporter_username?: string;
  target_type: string;
  target_id: string;
  target_title?: string;
  reason: string;
  description: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'rejected';
  reviewed_by: string | null;
  created_at: string;
  updated_at: string;
}
