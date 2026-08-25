// src/components/anime/AnimeCard.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Play, Tv, ShieldCheck } from 'lucide-react';
import { Anime } from '../../types/anime';
import { Badge } from '../ui/Badge';

interface AnimeCardProps {
  anime: Anime;
}

export const AnimeCard: React.FC<AnimeCardProps> = ({ anime }) => {
  return (
    <motion.div
      whileHover={{ y: -6, transition: { duration: 0.25, ease: 'easeOut' } }}
      whileTap={{ scale: 0.98 }}
      className="h-full flex flex-col"
    >
      <Link
        id={`anime-card-${anime.slug}`}
        to={`/anime/${anime.slug}`}
        className="group flex flex-col h-full bg-[#121214] hover:bg-[#1A1A1D] border border-white/5 hover:border-[#FF4D00]/30 rounded-2xl overflow-hidden transition-colors duration-300 hover:shadow-2xl hover:shadow-black/70"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#050505]">
          <img
            src={anime.poster_url || '/placeholder.svg'}
            alt={anime.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/placeholder.svg';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121214] via-transparent to-transparent opacity-80 group-hover:opacity-40 transition-opacity duration-300" />

          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1 z-10">
            <Badge variant="primary" size="sm">
              {anime.rating}
            </Badge>
          </div>

          {/* Hover play button icon */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40 backdrop-blur-[2px] z-10">
            <div className="w-12 h-12 rounded-full bg-[#FF4D00] text-white flex items-center justify-center shadow-xl shadow-[#FF4D00]/40 transform scale-90 group-hover:scale-100 transition-transform duration-300">
              <Play className="w-5 h-5 fill-white ml-0.5" />
            </div>
          </div>

          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-xs font-semibold text-white z-10">
            <div className="flex items-center gap-1 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/10 text-emerald-400 shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="text-[10px]">Official</span>
            </div>
            <div className="flex items-center gap-1 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/10 text-gray-300 shadow-sm">
              <Tv className="w-3.5 h-3.5" />
              <span>{anime.episodes?.length || anime.episodes_count || 1} Ep</span>
            </div>
          </div>
        </div>

        <div className="p-4 flex flex-col flex-1">
          <h3 className="font-bold text-sm text-white group-hover:text-[#FF4D00] transition-colors line-clamp-1">
            {anime.title}
          </h3>
          <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
            {anime.description}
          </p>

          <div className="mt-auto pt-3 flex items-center justify-between text-[11px] text-gray-400 border-t border-white/5">
            <span>{anime.season} {anime.year}</span>
            <span className="text-[#FF4D00] font-semibold">{anime.genres?.[0] || 'Anime'}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

