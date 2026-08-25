// src/services/commentService.ts
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Comment } from '../types/manga';
import { BookmarkItem } from '../types/user';
import { SAMPLE_PROFILES, SAMPLE_MANGA, SAMPLE_BOOKS, SAMPLE_ANIME } from '../lib/constants';
import { getStoredItem, setStoredItem } from '../lib/utils';

const COMMENTS_STORAGE_KEY = 'mangaverse_comments';
const RATINGS_STORAGE_KEY = 'mangaverse_ratings';
const BOOKMARKS_STORAGE_KEY = 'mangaverse_bookmarks';
const LIKES_STORAGE_KEY = 'mangaverse_likes';

// Initial sample comments
const DEFAULT_COMMENTS: Comment[] = [
  {
    id: 'cmt-1',
    user_id: 'usr-ayumi-02',
    target_type: 'manga',
    target_id: 'manga-01',
    parent_id: null,
    content: 'The sword fight sequences in Chapter 1 are breathtaking! The celestial blade concept is top-tier.',
    likes_count: 34,
    created_at: '2025-03-02T14:30:00Z',
    updated_at: '2025-03-02T14:30:00Z',
    user: SAMPLE_PROFILES[1],
  },
  {
    id: 'cmt-2',
    user_id: 'usr-kenji-01',
    target_type: 'manga',
    target_id: 'manga-01',
    parent_id: 'cmt-1',
    content: 'Thank you Ayumi! Chapter 3 is going to reveal more about the silver crescent origins.',
    likes_count: 18,
    created_at: '2025-03-02T16:00:00Z',
    updated_at: '2025-03-02T16:00:00Z',
    user: SAMPLE_PROFILES[0],
  },
];

export async function getComments(targetType: string, targetId: string): Promise<Comment[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('comments')
      .select('*, user:profiles(*)')
      .eq('target_type', targetType as any)
      .eq('target_id', targetId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return (data as any) || [];
  }

  const allComments = getStoredItem<Comment[]>(COMMENTS_STORAGE_KEY, DEFAULT_COMMENTS);
  return allComments.filter((c) => c.target_type === targetType && c.target_id === targetId);
}

export async function addComment(
  userId: string,
  targetType: 'manga' | 'chapter' | 'book' | 'anime',
  targetId: string,
  content: string,
  parentId: string | null = null,
  userProfile?: any
): Promise<Comment> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('comments')
      .insert({
        user_id: userId,
        target_type: targetType,
        target_id: targetId,
        parent_id: parentId,
        content,
      })
      .select('*, user:profiles(*)')
      .single();

    if (error) throw error;
    return data as any;
  }

  const newComment: Comment = {
    id: `cmt-${Date.now()}`,
    user_id: userId,
    target_type: targetType,
    target_id: targetId,
    parent_id: parentId,
    content,
    likes_count: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    user: userProfile || SAMPLE_PROFILES[0],
  };

  const allComments = getStoredItem<Comment[]>(COMMENTS_STORAGE_KEY, DEFAULT_COMMENTS);
  setStoredItem(COMMENTS_STORAGE_KEY, [newComment, ...allComments]);
  return newComment;
}

export async function deleteComment(commentId: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('comments').delete().eq('id', commentId);
    if (error) throw error;
    return true;
  }

  const allComments = getStoredItem<Comment[]>(COMMENTS_STORAGE_KEY, DEFAULT_COMMENTS);
  setStoredItem(COMMENTS_STORAGE_KEY, allComments.filter((c) => c.id !== commentId && c.parent_id !== commentId));
  return true;
}

export async function toggleBookmark(
  userId: string,
  contentType: 'manga' | 'book' | 'anime',
  contentId: string
): Promise<boolean> {
  if (isSupabaseConfigured) {
    const { data: existing } = await supabase
      .from('bookmarks')
      .select('id')
      .eq('user_id', userId)
      .eq('content_type', contentType)
      .eq('content_id', contentId)
      .single();

    if (existing) {
      await supabase.from('bookmarks').delete().eq('id', existing.id);
      return false; // unbookmarked
    } else {
      await supabase.from('bookmarks').insert({
        user_id: userId,
        content_type: contentType,
        content_id: contentId,
      });
      return true; // bookmarked
    }
  }

  const bookmarks = getStoredItem<BookmarkItem[]>(BOOKMARKS_STORAGE_KEY, [
    {
      id: 'bm-1',
      user_id: 'usr-kenji-01',
      content_type: 'manga',
      content_id: 'manga-01',
      created_at: new Date().toISOString(),
    },
  ]);

  const index = bookmarks.findIndex(
    (b) => b.user_id === userId && b.content_type === contentType && b.content_id === contentId
  );

  if (index >= 0) {
    bookmarks.splice(index, 1);
    setStoredItem(BOOKMARKS_STORAGE_KEY, bookmarks);
    return false;
  } else {
    bookmarks.push({
      id: `bm-${Date.now()}`,
      user_id: userId,
      content_type: contentType,
      content_id: contentId,
      created_at: new Date().toISOString(),
    });
    setStoredItem(BOOKMARKS_STORAGE_KEY, bookmarks);
    return true;
  }
}

export async function checkIsBookmarked(
  userId: string,
  contentType: 'manga' | 'book' | 'anime',
  contentId: string
): Promise<boolean> {
  if (isSupabaseConfigured) {
    const { data } = await supabase
      .from('bookmarks')
      .select('id')
      .eq('user_id', userId)
      .eq('content_type', contentType)
      .eq('content_id', contentId)
      .single();
    return Boolean(data);
  }

  const bookmarks = getStoredItem<BookmarkItem[]>(BOOKMARKS_STORAGE_KEY, []);
  return bookmarks.some(
    (b) => b.user_id === userId && b.content_type === contentType && b.content_id === contentId
  );
}

export async function getUserBookmarks(userId: string): Promise<BookmarkItem[]> {
  const bookmarks = getStoredItem<BookmarkItem[]>(BOOKMARKS_STORAGE_KEY, [
    {
      id: 'bm-1',
      user_id: userId,
      content_type: 'manga',
      content_id: 'manga-01',
      created_at: new Date().toISOString(),
    },
  ]).filter((b) => b.user_id === userId);

  // Populate content metadata
  return bookmarks.map((b) => {
    if (b.content_type === 'manga') {
      const manga = SAMPLE_MANGA.find((m) => m.id === b.content_id);
      return {
        ...b,
        content: manga
          ? {
              id: manga.id,
              title: manga.title,
              slug: manga.slug,
              cover_url: manga.cover_url,
              rating_average: manga.rating_average,
            }
          : undefined,
      };
    } else if (b.content_type === 'book') {
      const book = SAMPLE_BOOKS.find((bk) => bk.id === b.content_id);
      return {
        ...b,
        content: book
          ? {
              id: book.id,
              title: book.title,
              slug: book.slug,
              cover_url: book.cover_url,
              creator_name: book.author_name,
              rating_average: book.rating_average,
            }
          : undefined,
      };
    } else {
      const anime = SAMPLE_ANIME.find((a) => a.id === b.content_id);
      return {
        ...b,
        content: anime
          ? {
              id: anime.id,
              title: anime.title,
              slug: anime.slug,
              poster_url: anime.poster_url,
              genres: anime.genres,
            }
          : undefined,
      };
    }
  });
}

export async function rateContent(
  userId: string,
  contentType: 'manga' | 'book' | 'anime',
  contentId: string,
  rating: number
): Promise<void> {
  if (isSupabaseConfigured) {
    await supabase.from('ratings').upsert({
      user_id: userId,
      target_type: contentType,
      target_id: contentId,
      rating,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'user_id,target_type,target_id',
    });
    return;
  }

  const ratings = getStoredItem<any[]>(RATINGS_STORAGE_KEY, []);
  const filtered = ratings.filter(
    (r) => !(r.user_id === userId && r.target_type === contentType && r.target_id === contentId)
  );
  setStoredItem(RATINGS_STORAGE_KEY, [
    ...filtered,
    { user_id: userId, target_type: contentType, target_id: contentId, rating },
  ]);
}
