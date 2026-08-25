// src/pages/BooksList.tsx
import React, { useState, useEffect } from 'react';
import { Search, BookOpen, BookMarked } from 'lucide-react';
import { Book } from '../types/books';
import { getBooksList } from '../services/bookService';
import { BookCard } from '../components/books/BookCard';
import { LoadingState } from '../components/ui/LoadingState';
import { EmptyState } from '../components/ui/EmptyState';

export const BooksList: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await getBooksList(search, genre);
        setBooks(data);
      } catch (err) {
        console.error('Failed to fetch books:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [search, genre]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Original Books & Web Novels
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Discover serialized light novels, fantasy epics, and author-published stories.
          </p>
        </div>

        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search novels, authors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading book collection..." />
      ) : books.length === 0 ? (
        <EmptyState
          icon={<BookMarked className="w-7 h-7 text-indigo-400" />}
          title="No Books Found"
          description="Try adjusting your search keywords."
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
};
