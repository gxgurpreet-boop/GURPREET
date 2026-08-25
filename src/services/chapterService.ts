// src/services/chapterService.ts
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Chapter, ChapterPage, ReadingProgress } from '../types/manga';
import { SAMPLE_CHAPTER_PAGES } from '../lib/constants';
import { getStoredItem, setStoredItem, slugify } from '../lib/utils';
import { ChapterInput } from '../lib/validations';

const CHAPTERS_STORAGE_KEY = 'mangaverse_chapters';
const PAGES_STORAGE_KEY = 'mangaverse_chapter_pages';
const READING_PROGRESS_STORAGE_KEY = 'mangaverse_reading_progress';

// Initial default chapters for sample manga
const DEFAULT_CHAPTERS: Chapter[] = [
  {
    id: 'ch-moonlit-1',
    manga_id: 'manga-01',
    chapter_number: 1,
    title: 'The Blade Beneath the Eclipse',
    slug: 'chapter-1',
    description: 'Ren discovers the forbidden Silver Crescent katana in the ruins of the Tengu Shrine.',
    status: 'published',
    published_at: '2025-03-01T00:00:00Z',
    scheduled_at: null,
    views: 45200,
    created_at: '2025-03-01T00:00:00Z',
    updated_at: '2025-03-01T00:00:00Z',
    pages_count: 6,
  },
  {
    id: 'ch-moonlit-2',
    manga_id: 'manga-01',
    chapter_number: 2,
    title: 'Whispers in the Bamboo Mist',
    slug: 'chapter-2',
    description: 'Pursued by the Shogun’s Void Guard, Ren unleashes the first celestial kata.',
    status: 'published',
    published_at: '2025-03-08T00:00:00Z',
    scheduled_at: null,
    views: 38900,
    created_at: '2025-03-08T00:00:00Z',
    updated_at: '2025-03-08T00:00:00Z',
    pages_count: 6,
  },
  {
    id: 'ch-neon-1',
    manga_id: 'manga-02',
    chapter_number: 1,
    title: 'Neural Glitch in Shinjuku',
    slug: 'chapter-1',
    description: 'Yokai anomalies infect the optic implants of high-tier executives.',
    status: 'published',
    published_at: '2025-05-12T00:00:00Z',
    scheduled_at: null,
    views: 29000,
    created_at: '2025-05-12T00:00:00Z',
    updated_at: '2025-05-12T00:00:00Z',
    pages_count: 6,
  },
];

export async function getChapters(mangaId: string): Promise<Chapter[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('chapters')
      .select('*')
      .eq('manga_id', mangaId)
      .order('chapter_number', { ascending: true });

    if (error) {
      console.error('getChapters error:', error);
      return [];
    }
    return (data as any) || [];
  }

  const allChapters = getStoredItem<Chapter[]>(CHAPTERS_STORAGE_KEY, DEFAULT_CHAPTERS);
  return allChapters.filter((c) => c.manga_id === mangaId).sort((a, b) => a.chapter_number - b.chapter_number);
}

export async function getChapterBySlug(mangaId: string, chapterSlug: string): Promise<Chapter | null> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('chapters')
      .select('*')
      .eq('manga_id', mangaId)
      .eq('slug', chapterSlug)
      .single();

    if (error) return null;
    return data as any;
  }

  const chapters = await getChapters(mangaId);
  return chapters.find((c) => c.slug === chapterSlug) || null;
}

export async function getChapterPages(chapterId: string): Promise<ChapterPage[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('chapter_pages')
      .select('*')
      .eq('chapter_id', chapterId)
      .order('page_number', { ascending: true });

    if (error) return [];
    return (data as any) || [];
  }

  const pagesMap = getStoredItem<Record<string, ChapterPage[]>>(PAGES_STORAGE_KEY, {});
  if (pagesMap[chapterId] && pagesMap[chapterId].length > 0) {
    return pagesMap[chapterId];
  }

  // Provide high quality reader sample pages
  return SAMPLE_CHAPTER_PAGES.map((url, idx) => ({
    id: `page-${chapterId}-${idx + 1}`,
    chapter_id: chapterId,
    page_number: idx + 1,
    image_path: `pages/${chapterId}/${idx + 1}.webp`,
    image_url: url,
    created_at: new Date().toISOString(),
  }));
}

export async function createChapter(
  mangaId: string,
  input: ChapterInput,
  pages: { page_number: number; image_url: string }[] = []
): Promise<Chapter> {
  const slug = `chapter-${input.chapter_number}`;

  if (isSupabaseConfigured) {
    const { data: chapterData, error: chapterError } = await supabase
      .from('chapters')
      .insert({
        manga_id: mangaId,
        chapter_number: input.chapter_number,
        title: input.title,
        slug,
        description: input.description || '',
        status: input.status,
        published_at: input.status === 'published' ? new Date().toISOString() : null,
        scheduled_at: input.scheduled_at || null,
      })
      .select()
      .single();

    if (chapterError || !chapterData) throw (chapterError || new Error('Failed to create chapter'));

    if (pages.length > 0) {
      const pageInserts = pages.map((p) => ({
        chapter_id: chapterData.id,
        page_number: p.page_number,
        image_path: `manga-pages/${chapterData.id}/${p.page_number}.webp`,
        image_url: p.image_url,
      }));
      await supabase.from('chapter_pages').insert(pageInserts);
    }

    return chapterData as any;
  }

  const newChapterId = `ch-${Date.now()}`;
  const newChapter: Chapter = {
    id: newChapterId,
    manga_id: mangaId,
    chapter_number: input.chapter_number,
    title: input.title,
    slug,
    description: input.description || '',
    status: input.status,
    published_at: input.status === 'published' ? new Date().toISOString() : null,
    scheduled_at: input.scheduled_at || null,
    views: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    pages_count: pages.length || SAMPLE_CHAPTER_PAGES.length,
  };

  const allChapters = getStoredItem<Chapter[]>(CHAPTERS_STORAGE_KEY, DEFAULT_CHAPTERS);
  setStoredItem(CHAPTERS_STORAGE_KEY, [...allChapters, newChapter]);

  if (pages.length > 0) {
    const pagesMap = getStoredItem<Record<string, ChapterPage[]>>(PAGES_STORAGE_KEY, {});
    pagesMap[newChapterId] = pages.map((p) => ({
      id: `page-${newChapterId}-${p.page_number}`,
      chapter_id: newChapterId,
      page_number: p.page_number,
      image_path: `pages/${newChapterId}/${p.page_number}.webp`,
      image_url: p.image_url,
      created_at: new Date().toISOString(),
    }));
    setStoredItem(PAGES_STORAGE_KEY, pagesMap);
  }

  return newChapter;
}

export async function saveChapterPages(
  chapterId: string,
  pages: { page_number: number; image_path: string; image_url: string }[]
): Promise<void> {
  if (isSupabaseConfigured) {
    const pageInserts = pages.map((p) => ({
      chapter_id: chapterId,
      page_number: p.page_number,
      image_path: p.image_path,
      image_url: p.image_url,
    }));
    await supabase.from('chapter_pages').upsert(pageInserts);
    return;
  }

  const pagesMap = getStoredItem<Record<string, ChapterPage[]>>(PAGES_STORAGE_KEY, {});
  pagesMap[chapterId] = pages.map((p) => ({
    id: `page-${chapterId}-${p.page_number}`,
    chapter_id: chapterId,
    page_number: p.page_number,
    image_path: p.image_path,
    image_url: p.image_url,
    created_at: new Date().toISOString(),
  }));
  setStoredItem(PAGES_STORAGE_KEY, pagesMap);
}

export async function saveReadingProgress(
  userId: string,
  mangaId: string,
  chapterId: string,
  pageNumber: number,
  progressPercent: number
): Promise<void> {
  if (isSupabaseConfigured) {
    await supabase.from('reading_progress').upsert({
      user_id: userId,
      manga_id: mangaId,
      chapter_id: chapterId,
      page_number: pageNumber,
      progress_percent: progressPercent,
      last_read_at: new Date().toISOString(),
    }, {
      onConflict: 'user_id,chapter_id',
    });
    return;
  }

  const stored = getStoredItem<ReadingProgress[]>(READING_PROGRESS_STORAGE_KEY, []);
  const filtered = stored.filter((item) => !(item.user_id === userId && item.chapter_id === chapterId));
  const newProgress: ReadingProgress = {
    id: `prog-${Date.now()}`,
    user_id: userId,
    manga_id: mangaId,
    chapter_id: chapterId,
    page_number: pageNumber,
    progress_percent: progressPercent,
    last_read_at: new Date().toISOString(),
  };

  setStoredItem(READING_PROGRESS_STORAGE_KEY, [newProgress, ...filtered]);
}

export async function getUserReadingProgress(userId: string): Promise<ReadingProgress[]> {
  if (isSupabaseConfigured) {
    const { data } = await supabase
      .from('reading_progress')
      .select('*, manga(*), chapter:chapters(*)')
      .eq('user_id', userId)
      .order('last_read_at', { ascending: false });

    return (data as any) || [];
  }

  return getStoredItem<ReadingProgress[]>(READING_PROGRESS_STORAGE_KEY, []);
}
