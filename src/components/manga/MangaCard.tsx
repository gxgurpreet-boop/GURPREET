// src/components/manga/MangaCard.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Star, Eye, BookOpen } from 'lucide-react';
import { Manga } from '../../types/manga';
import { formatNumber } from '../../lib/utils';
import { Badge } from '../ui/Badge';

interface MangaCardProps {
  manga: Manga;
  aspectRatio?: 'tall' | 'wide';
}

export const MangaCard: React.FC<MangaCardProps> = ({ manga }) => {
  return (
    <motion.div
      whileHover={{ y: -6, transition: { duration: 0.25, ease: 'easeOut' } }}
      whileTap={{ scale: 0.98 }}
      className="h-full flex flex-col"
    >
      <Link
        id={`manga-card-${manga.slug}`}
        to={`/manga/${manga.slug}`}
        className="group flex flex-col h-full bg-[#121214] hover:bg-[#1A1A1D] border border-white/5 hover:border-[#FF4D00]/30 rounded-2xl overflow-hidden transition-colors duration-300 hover:shadow-2xl hover:shadow-black/70"
      >
        {/* Cover Image */}
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#050505]">
          <img
            src={manga.cover_url || '/placeholder.svg'}
            alt={manga.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/placeholder.svg';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121214] via-transparent to-transparent opacity-80 group-hover:opacity-40 transition-opacity duration-300" />

          {/* Rating & Status Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 z-10">
            <Badge variant={manga.status === 'completed' ? 'success' : 'primary'} size="sm">
              {manga.status.toUpperCase()}
            </Badge>
            {manga.content_rating === 'mature' && (
              <Badge variant="warning" size="sm">
                18+
              </Badge>
            )}
          </div>

          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-xs font-semibold text-white z-10">
            <div className="flex items-center gap-1 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/10 shadow-sm">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{manga.rating_average.toFixed(1)}</span>
            </div>
            <div className="flex items-center gap-1 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/10 text-gray-300 shadow-sm">
              <Eye className="w-3.5 h-3.5" />
              <span>{formatNumber(manga.views)}</span>
            </div>
          </div>
        </div>

        {/* Info Content */}
        <div className="p-4 flex flex-col flex-1">
          <h3 className="font-bold text-sm text-white group-hover:text-[#FF4D00] transition-colors line-clamp-1">
            {manga.title}
          </h3>
          <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
            {manga.description}
          </p>

          <div className="mt-auto pt-3 flex items-center justify-between text-[11px] text-gray-400 border-t border-white/5">
            <span className="truncate max-w-[120px]">
              {manga.creator?.display_name || 'Creator'}
            </span>
            <span className="flex items-center gap-1 font-semibold text-[#FF4D00]">
              <BookOpen className="w-3 h-3" />
              {manga.chapters_count || 0} Ch.
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

