// src/pages/AnimeList.tsx
import React, { useState, useEffect } from 'react';
import { Search, ShieldCheck, Tv, Film } from 'lucide-react';
import { Anime } from '../types/anime';
import { getAnimeList } from '../services/animeService';
import { AnimeCard } from '../components/anime/AnimeCard';
import { LoadingState } from '../components/ui/LoadingState';
import { EmptyState } from '../components/ui/EmptyState';

export const AnimeList: React.FC = () => {
  const [animeList, setAnimeList] = useState<Anime[]>([]);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadAnime = async () => {
    try {
      setLoading(true);
      const data = await getAnimeList(search, genre);
      setAnimeList(data);
    } catch (err) {
      console.error('Failed to load anime list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnime();
  }, [search, genre]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>100% LEGAL & LICENSED STREAMING</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Official Anime Streams
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Watch official episodes, trailers, and studio adaptations of top manga titles.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search anime titles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <LoadingState message="Loading authorized anime streams..." />
      ) : animeList.length === 0 ? (
        <EmptyState
          icon={<Film className="w-7 h-7 text-indigo-400" />}
          title="No Anime Streams Found"
          description="Try modifying your search keywords."
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
          {animeList.map((anime) => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
      )}
    </div>
  );
};
