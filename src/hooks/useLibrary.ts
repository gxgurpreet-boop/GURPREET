// src/hooks/useLibrary.ts
import { useState, useEffect, useCallback } from 'react';
import { BookmarkItem, UserProfile } from '../types/user';
import { ReadingProgress } from '../types/manga';
import { WatchProgress } from '../types/anime';
import { getUserBookmarks } from '../services/commentService';
import { getUserReadingProgress } from '../services/chapterService';
import { getUserWatchProgress } from '../services/animeService';
import { getUserFollowedCreators } from '../services/profileService';
import { useAuth } from './useAuth';

export function useLibrary() {
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [readingProgress, setReadingProgress] = useState<ReadingProgress[]>([]);
  const [watchProgress, setWatchProgress] = useState<WatchProgress[]>([]);
  const [followedCreators, setFollowedCreators] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLibrary = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [bm, rp, wp, fc] = await Promise.all([
        getUserBookmarks(user.id),
        getUserReadingProgress(user.id),
        getUserWatchProgress(user.id),
        getUserFollowedCreators(user.id),
      ]);
      setBookmarks(bm);
      setReadingProgress(rp);
      setWatchProgress(wp);
      setFollowedCreators(fc);
    } catch (err) {
      console.error('Error fetching library data:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchLibrary();
  }, [fetchLibrary]);

  return {
    bookmarks,
    readingProgress,
    watchProgress,
    followedCreators,
    loading,
    refetch: fetchLibrary,
  };
}
