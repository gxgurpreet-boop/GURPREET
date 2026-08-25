// src/pages/MangaDiscovery.tsx
import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useManga } from '../hooks/useManga';
import { MANGA_GENRES } from '../lib/constants';
import { MangaGrid } from '../components/manga/MangaGrid';
import { LoadingState } from '../components/ui/LoadingState';

export const MangaDiscovery: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentGenre = searchParams.get('genre') || 'all';
  const currentStatus = searchParams.get('status') || 'all';
  const currentSort = (searchParams.get('sort') as any) || 'popular';
  const currentSearch = searchParams.get('q') || '';

  const [searchInput, setSearchInput] = useState(currentSearch);

  const { mangaList, total, loading, refetch } = useManga({
    genreSlug: currentGenre !== 'all' ? currentGenre : undefined,
    status: currentStatus !== 'all' ? (currentStatus as any) : undefined,
    sortBy: currentSort,
    search: currentSearch || undefined,
  });

  const updateFilter = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value && value !== 'all') {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter('q', searchInput.trim());
  };

  const handleReset = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Browse Manga & Webtoons
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          Explore {total} creator-published series, serialized webtoons, and graphic novels
        </p>
      </div>

      {/* Filter Control Bar */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              id="discovery-search-input"
              type="text"
              placeholder="Search by manga title, creator, or keyword..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
          </form>

          {/* Sort & Status Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 font-medium">Status:</span>
              <select
                id="filter-status-select"
                value={currentStatus}
                onChange={(e) => updateFilter('status', e.target.value)}
                className="px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="all">All Status</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="hiatus">Hiatus</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 font-medium">Sort by:</span>
              <select
                id="filter-sort-select"
                value={currentSort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="popular">Most Popular</option>
                <option value="latest">Recently Added</option>
                <option value="rating">Highest Rated</option>
                <option value="title">Alphabetical (A-Z)</option>
              </select>
            </div>

            {(currentGenre !== 'all' || currentStatus !== 'all' || currentSearch) && (
              <button
                id="btn-reset-filters"
                onClick={handleReset}
                className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 px-3 py-1.5 rounded-xl hover:bg-rose-950/20 border border-rose-900/40 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Genres Pill Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-zinc-800/80 scrollbar-none">
          <button
            onClick={() => updateFilter('genre', 'all')}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              currentGenre === 'all'
                ? 'bg-indigo-600 text-white font-semibold'
                : 'bg-zinc-950 text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            All Genres
          </button>
          {MANGA_GENRES.map((g) => (
            <button
              key={g.slug}
              id={`genre-pill-${g.slug}`}
              onClick={() => updateFilter('genre', g.slug)}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                currentGenre === g.slug
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'bg-zinc-950 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800/80'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Results */}
      {loading ? (
        <LoadingState message="Fetching manga library..." />
      ) : (
        <MangaGrid
          mangaList={mangaList}
          emptyMessage="Try adjusting your search terms or genre filters."
        />
      )}
    </div>
  );
};
