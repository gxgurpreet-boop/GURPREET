// src/services/mangaService.ts
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Manga } from '../types/manga';
import { SAMPLE_MANGA, GENRES } from '../lib/constants';
import { getStoredItem, setStoredItem, slugify } from '../lib/utils';
import { MangaInput } from '../lib/validations';

const MANGA_STORAGE_KEY = 'mangaverse_manga_list';

export interface MangaFilterOptions {
  search?: string;
  genreSlug?: string;
  status?: string;
  sortBy?: 'popular' | 'newest' | 'updated' | 'rating';
  page?: number;
  pageSize?: number;
  creatorId?: string;
}

export async function getMangaList(options: MangaFilterOptions = {}): Promise<{ manga: Manga[]; total: number }> {
  const {
    search = '',
    genreSlug,
    status,
    sortBy = 'popular',
    page = 1,
    pageSize = 12,
    creatorId,
  } = options;

  if (isSupabaseConfigured) {
    let query = supabase
      .from('manga')
      .select('*, creator:profiles(*)', { count: 'exact' });

    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }
    if (status && status !== 'all') {
      query = query.eq('status', status as any);
    }
    if (creatorId) {
      query = query.eq('creator_id', creatorId);
    }

    if (sortBy === 'popular') query = query.order('views', { ascending: false });
    else if (sortBy === 'newest') query = query.order('created_at', { ascending: false });
    else if (sortBy === 'updated') query = query.order('updated_at', { ascending: false });
    else if (sortBy === 'rating') query = query.order('rating_average', { ascending: false });

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    query = query.range(from, to);

    const { data, count, error } = await query;
    if (error) {
      console.error('Supabase getMangaList error:', error);
      return { manga: [], total: 0 };
    }

    return { manga: (data as any) || [], total: count || 0 };
  }

  // Local storage / fallback dataset
  let list = getStoredItem<Manga[]>(MANGA_STORAGE_KEY, SAMPLE_MANGA);

  if (creatorId) {
    list = list.filter((m) => m.creator_id === creatorId);
  }
  if (search) {
    const q = search.toLowerCase();
    list = list.filter((m) => m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q));
  }
  if (genreSlug && genreSlug !== 'all') {
    list = list.filter((m) => m.genres?.some((g) => g.slug === genreSlug));
  }
  if (status && status !== 'all') {
    list = list.filter((m) => m.status === status);
  }

  if (sortBy === 'popular') list.sort((a, b) => b.views - a.views);
  else if (sortBy === 'newest') list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  else if (sortBy === 'updated') list.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
  else if (sortBy === 'rating') list.sort((a, b) => b.rating_average - a.rating_average);

  const total = list.length;
  const start = (page - 1) * pageSize;
  const pagedManga = list.slice(start, start + pageSize);

  return { manga: pagedManga, total };
}

export async function getMangaBySlug(slug: string): Promise<Manga | null> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('manga')
      .select('*, creator:profiles(*), chapters(*)')
      .eq('slug', slug)
      .single();

    if (error) return null;
    return data as any;
  }

  const list = getStoredItem<Manga[]>(MANGA_STORAGE_KEY, SAMPLE_MANGA);
  const found = list.find((m) => m.slug === slug);
  return found || null;
}

export async function createManga(creatorId: string, input: MangaInput): Promise<Manga> {
  const slug = slugify(input.title);

  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('manga')
      .insert({
        creator_id: creatorId,
        title: input.title,
        slug,
        alternative_title: input.alternative_title || '',
        description: input.description,
        cover_url: input.cover_url,
        banner_url: input.banner_url || '',
        status: input.status,
        language: input.language,
        content_rating: input.content_rating,
        published_at: new Date().toISOString(),
      })
      .select('*, creator:profiles(*)')
      .single();

    if (error) throw error;
    return data as any;
  }

  const selectedGenres = GENRES.filter((g) => input.genres.includes(g.id) || input.genres.includes(g.slug));
  const newManga: Manga = {
    id: `manga-${Date.now()}`,
    creator_id: creatorId,
    title: input.title,
    slug,
    alternative_title: input.alternative_title || '',
    description: input.description,
    cover_url: input.cover_url,
    banner_url: input.banner_url || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80',
    status: input.status,
    language: input.language,
    content_rating: input.content_rating,
    views: 1,
    likes_count: 0,
    followers_count: 0,
    rating_average: 5.0,
    rating_count: 1,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    genres: selectedGenres.length > 0 ? selectedGenres : [GENRES[0]],
    chapters_count: 0,
  };

  const list = getStoredItem<Manga[]>(MANGA_STORAGE_KEY, SAMPLE_MANGA);
  setStoredItem(MANGA_STORAGE_KEY, [newManga, ...list]);
  return newManga;
}

export async function updateManga(mangaId: string, input: Partial<MangaInput>): Promise<boolean> {
  if (isSupabaseConfigured) {
    const { error } = await supabase
      .from('manga')
      .update({
        ...(input.title ? { title: input.title, slug: slugify(input.title) } : {}),
        ...(input.alternative_title !== undefined ? { alternative_title: input.alternative_title } : {}),
        ...(input.description ? { description: input.description } : {}),
        ...(input.cover_url ? { cover_url: input.cover_url } : {}),
        ...(input.banner_url ? { banner_url: input.banner_url } : {}),
        ...(input.status ? { status: input.status } : {}),
        ...(input.language ? { language: input.language } : {}),
        ...(input.content_rating ? { content_rating: input.content_rating } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq('id', mangaId);
    if (error) throw error;
    return true;
  }

  const list = getStoredItem<Manga[]>(MANGA_STORAGE_KEY, SAMPLE_MANGA);
  const index = list.findIndex((m) => m.id === mangaId);
  if (index >= 0) {
    const { genres, tags, ...rest } = input;
    list[index] = {
      ...list[index],
      ...rest,
      ...(genres
        ? {
            genres: genres.map((g) => ({
              id: `g-${g.toLowerCase()}`,
              name: g,
              slug: slugify(g),
            })),
          }
        : {}),
      ...(tags
        ? {
            tags: tags.map((t) => ({
              id: `t-${t.toLowerCase()}`,
              name: t,
              slug: slugify(t),
            })),
          }
        : {}),
      updated_at: new Date().toISOString(),
    };
    setStoredItem(MANGA_STORAGE_KEY, list);
    return true;
  }
  return false;
}

export async function deleteManga(mangaId: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('manga').delete().eq('id', mangaId);
    if (error) throw error;
    return true;
  }
  const list = getStoredItem<Manga[]>(MANGA_STORAGE_KEY, SAMPLE_MANGA);
  setStoredItem(MANGA_STORAGE_KEY, list.filter((m) => m.id !== mangaId));
  return true;
}
