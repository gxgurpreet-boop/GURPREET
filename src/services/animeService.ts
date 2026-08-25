// src/services/animeService.ts
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Anime, AnimeEpisode, WatchProgress } from '../types/anime';
import { SAMPLE_ANIME } from '../lib/constants';
import { getStoredItem, setStoredItem } from '../lib/utils';

const ANIME_STORAGE_KEY = 'mangaverse_anime_list';
const WATCH_PROGRESS_KEY = 'mangaverse_watch_progress';

export async function getAnimeList(search = '', genre = 'all'): Promise<Anime[]> {
  if (isSupabaseConfigured) {
    let query = supabase.from('anime').select('*, anime_episodes(*)');
    if (search) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    const { data, error } = await query;
    if (error) return [];
    return (data as any) || [];
  }

  let list = getStoredItem<Anime[]>(ANIME_STORAGE_KEY, SAMPLE_ANIME);
  if (search) {
    const q = search.toLowerCase();
    list = list.filter((a) => a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q));
  }
  if (genre !== 'all') {
    list = list.filter((a) => a.genres.includes(genre));
  }
  return list;
}

export async function getAnimeBySlug(slug: string): Promise<Anime | null> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('anime')
      .select('*, anime_episodes(*)')
      .eq('slug', slug)
      .single();
    if (error) return null;
    return data as any;
  }

  const list = getStoredItem<Anime[]>(ANIME_STORAGE_KEY, SAMPLE_ANIME);
  return list.find((a) => a.slug === slug) || null;
}

export async function saveWatchProgress(
  userId: string,
  animeId: string,
  episodeId: string,
  progressSeconds: number,
  completed = false
): Promise<void> {
  if (isSupabaseConfigured) {
    await supabase.from('watch_progress').upsert({
      user_id: userId,
      anime_id: animeId,
      episode_id: episodeId,
      progress_seconds: progressSeconds,
      completed,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'user_id,episode_id',
    });
    return;
  }

  const stored = getStoredItem<WatchProgress[]>(WATCH_PROGRESS_KEY, []);
  const filtered = stored.filter((item) => !(item.user_id === userId && item.episode_id === episodeId));
  const newProgress: WatchProgress = {
    id: `wp-${Date.now()}`,
    user_id: userId,
    anime_id: animeId,
    episode_id: episodeId,
    progress_seconds: progressSeconds,
    completed,
    updated_at: new Date().toISOString(),
  };

  setStoredItem(WATCH_PROGRESS_KEY, [newProgress, ...filtered]);
}

export async function getUserWatchProgress(userId: string): Promise<WatchProgress[]> {
  if (isSupabaseConfigured) {
    const { data } = await supabase
      .from('watch_progress')
      .select('*, anime(*), episode:anime_episodes(*)')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    return (data as any) || [];
  }

  return getStoredItem<WatchProgress[]>(WATCH_PROGRESS_KEY, []);
}
