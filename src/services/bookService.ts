// src/services/bookService.ts
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Book, BookChapter } from '../types/books';
import { SAMPLE_BOOKS } from '../lib/constants';
import { getStoredItem, setStoredItem, slugify } from '../lib/utils';
import { BookInput } from '../lib/validations';

const BOOKS_STORAGE_KEY = 'mangaverse_books_list';

export async function getBooks(search = '', status = 'all'): Promise<Book[]> {
  if (isSupabaseConfigured) {
    let query = supabase.from('books').select('*, creator:profiles(*), book_chapters(*)');
    if (search) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    if (status !== 'all') query = query.eq('status', status as any);
    const { data, error } = await query;
    if (error) return [];
    return (data as any) || [];
  }

  let list = getStoredItem<Book[]>(BOOKS_STORAGE_KEY, SAMPLE_BOOKS);
  if (search) {
    const q = search.toLowerCase();
    list = list.filter((b) => b.title.toLowerCase().includes(q) || b.description.toLowerCase().includes(q));
  }
  if (status !== 'all') {
    list = list.filter((b) => b.status === status);
  }
  return list;
}

export async function getBookBySlug(slug: string): Promise<Book | null> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('books')
      .select('*, creator:profiles(*), book_chapters(*)')
      .eq('slug', slug)
      .single();
    if (error) return null;
    return data as any;
  }

  const list = getStoredItem<Book[]>(BOOKS_STORAGE_KEY, SAMPLE_BOOKS);
  return list.find((b) => b.slug === slug) || null;
}

export async function createBook(creatorId: string, input: BookInput): Promise<Book> {
  const slug = slugify(input.title);

  if (isSupabaseConfigured) {
    const { data: bookData, error: bookError } = await supabase
      .from('books')
      .insert({
        creator_id: creatorId,
        title: input.title,
        slug,
        description: input.description,
        cover_url: input.cover_url,
        author_name: input.author_name,
        language: input.language,
        status: input.status,
      })
      .select()
      .single();

    if (bookError || !bookData) throw (bookError || new Error('Failed to create book'));

    await supabase.from('book_chapters').insert({
      book_id: bookData.id,
      chapter_number: 1,
      title: input.initial_chapter_title,
      content: input.initial_chapter_content,
    });

    return bookData as any;
  }

  const newBookId = `book-${Date.now()}`;
  const initialChapter: BookChapter = {
    id: `bk-ch-${Date.now()}`,
    book_id: newBookId,
    chapter_number: 1,
    title: input.initial_chapter_title,
    content: input.initial_chapter_content,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const newBook: Book = {
    id: newBookId,
    creator_id: creatorId,
    title: input.title,
    slug,
    description: input.description,
    cover_url: input.cover_url,
    author_name: input.author_name,
    language: input.language,
    status: input.status,
    views: 1,
    rating_average: 5.0,
    rating_count: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    chapters_count: 1,
    chapters: [initialChapter],
  };

  const list = getStoredItem<Book[]>(BOOKS_STORAGE_KEY, SAMPLE_BOOKS);
  setStoredItem(BOOKS_STORAGE_KEY, [newBook, ...list]);
  return newBook;
}

export const getBooksList = getBooks;
