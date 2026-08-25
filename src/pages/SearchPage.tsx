// src/pages/SearchPage.tsx
import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, BookOpen, Tv, Film, Users, BookMarked } from 'lucide-react';
import { getMangaList } from '../services/mangaService';
import { getBooksList } from '../services/bookService';
import { getAnimeList } from '../services/animeService';
import { MangaCard } from '../components/manga/MangaCard';
import { BookCard } from '../components/books/BookCard';
import { AnimeCard } from '../components/anime/AnimeCard';
import { LoadingState } from '../components/ui/LoadingState';
import { EmptyState } from '../components/ui/EmptyState';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [searchInput, setSearchInput] = useState(query);

  const [activeTab, setActiveTab] = useState<'all' | 'manga' | 'books' | 'anime'>('all');
  const [mangaResults, setMangaResults] = useState<any[]>([]);
  const [bookResults, setBookResults] = useState<any[]>([]);
  const [animeResults, setAnimeResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const doSearch = async () => {
      if (!query.trim()) {
        setMangaResults([]);
        setBookResults([]);
        setAnimeResults([]);
        return;
      }
      try {
        setLoading(true);
        const [mangaRes, booksRes, animeRes] = await Promise.all([
          getMangaList({ search: query }),
          getBooksList(query),
          getAnimeList(query),
        ]);
        setMangaResults(mangaRes.manga);
        setBookResults(booksRes);
        setAnimeResults(animeRes);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    doSearch();
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSearchParams({ q: searchInput.trim() });
    }
  };

  const totalResults = mangaResults.length + bookResults.length + animeResults.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-16">
      {/* Search Header Form */}
      <div className="max-w-2xl mx-auto text-center space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Search MangaVerse</h1>
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
          <input
            type="text"
            placeholder="Search manga, original novels, anime, creators..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-zinc-900 border border-zinc-800 rounded-2xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 shadow-xl"
          />
        </form>
      </div>

      {query && (
        <div className="space-y-6">
          {/* Result Filter Tabs */}
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              All Results ({totalResults})
            </button>
            <button
              onClick={() => setActiveTab('manga')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'manga'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              Manga & Webtoons ({mangaResults.length})
            </button>
            <button
              onClick={() => setActiveTab('books')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'books'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              Books & Novels ({bookResults.length})
            </button>
            <button
              onClick={() => setActiveTab('anime')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'anime'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              Anime ({animeResults.length})
            </button>
          </div>

          {loading ? (
            <LoadingState message="Searching catalog..." />
          ) : totalResults === 0 ? (
            <EmptyState
              icon={<Search className="w-8 h-8 text-zinc-500" />}
              title={`No matches found for "${query}"`}
              description="Try checking for typos or searching for a broader term."
            />
          ) : (
            <div className="space-y-8">
              {/* Manga Section */}
              {(activeTab === 'all' || activeTab === 'manga') && mangaResults.length > 0 && (
                <div className="space-y-4">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-400" />
                    <span>Manga Series</span>
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {mangaResults.map((manga) => (
                      <MangaCard key={manga.id} manga={manga} />
                    ))}
                  </div>
                </div>
              )}

              {/* Books Section */}
              {(activeTab === 'all' || activeTab === 'books') && bookResults.length > 0 && (
                <div className="space-y-4">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <BookMarked className="w-4 h-4 text-purple-400" />
                    <span>Novels & Books</span>
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {bookResults.map((book) => (
                      <BookCard key={book.id} book={book} />
                    ))}
                  </div>
                </div>
              )}

              {/* Anime Section */}
              {(activeTab === 'all' || activeTab === 'anime') && animeResults.length > 0 && (
                <div className="space-y-4">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Tv className="w-4 h-4 text-emerald-400" />
                    <span>Anime Streams</span>
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {animeResults.map((anime) => (
                      <AnimeCard key={anime.id} anime={anime} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
