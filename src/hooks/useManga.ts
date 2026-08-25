// src/hooks/useManga.ts
import { useState, useEffect, useCallback } from 'react';
import { Manga, Chapter } from '../types/manga';
import { getMangaList, getMangaBySlug, MangaFilterOptions } from '../services/mangaService';
import { getChapters } from '../services/chapterService';
import { checkIsBookmarked, toggleBookmark, rateContent } from '../services/commentService';
import { useAuth } from './useAuth';

export function useManga(options: MangaFilterOptions = {}) {
  const [mangaList, setMangaList] = useState<Manga[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchManga = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getMangaList(options);
      setMangaList(res.manga);
      setTotal(res.total);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch manga');
    } finally {
      setLoading(false);
    }
  }, [
    options.search,
    options.genreSlug,
    options.status,
    options.sortBy,
    options.page,
    options.pageSize,
    options.creatorId,
  ]);

  useEffect(() => {
    fetchManga();
  }, [fetchManga]);

  return { mangaList, total, loading, error, refetch: fetchManga };
}

export function useMangaDetails(slug?: string) {
  const { user } = useAuth();
  const [manga, setManga] = useState<Manga | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetails = useCallback(async () => {
    if (!slug) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getMangaBySlug(slug);
      if (data) {
        setManga(data);
        const chs = await getChapters(data.id);
        setChapters(chs);

        if (user) {
          const bookmarked = await checkIsBookmarked(user.id, 'manga', data.id);
          setIsBookmarked(bookmarked);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load manga details');
    } finally {
      setLoading(false);
    }
  }, [slug, user]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleToggleBookmark = async () => {
    if (!user || !manga) return false;
    const nowBookmarked = await toggleBookmark(user.id, 'manga', manga.id);
    setIsBookmarked(nowBookmarked);
    return nowBookmarked;
  };

  const handleRate = async (rating: number) => {
    if (!user || !manga) return;
    await rateContent(user.id, 'manga', manga.id, rating);
    setManga(prev => prev ? {
      ...prev,
      rating_average: Number(((prev.rating_average * prev.rating_count + rating) / (prev.rating_count + 1)).toFixed(2)),
      rating_count: prev.rating_count + 1,
    } : null);
  };

  return {
    manga,
    chapters,
    isBookmarked,
    loading,
    error,
    toggleBookmark: handleToggleBookmark,
    rateManga: handleRate,
    refetch: fetchDetails,
  };
}
