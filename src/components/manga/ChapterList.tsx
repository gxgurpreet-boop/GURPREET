// src/components/manga/ChapterList.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, ArrowDownUp, BookOpen, Clock } from 'lucide-react';
import { Chapter } from '../../types/manga';
import { formatDate, formatNumber } from '../../lib/utils';
import { Badge } from '../ui/Badge';

interface ChapterListProps {
  chapters: Chapter[];
  mangaSlug: string;
}

export const ChapterList: React.FC<ChapterListProps> = ({ chapters, mangaSlug }) => {
  const [ascending, setAscending] = useState(false);

  const sortedChapters = [...chapters].sort((a, b) =>
    ascending
      ? a.chapter_number - b.chapter_number
      : b.chapter_number - a.chapter_number
  );

  return (
    <div className="bg-[#121214] border border-white/5 rounded-2xl p-4 sm:p-6">
      <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#FF4D00]" />
          <h3 className="font-bold text-white text-base">Chapters ({chapters.length})</h3>
        </div>

        <button
          id="btn-sort-chapters"
          onClick={() => setAscending(!ascending)}
          className="flex items-center gap-1.5 text-xs text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-full border border-white/10 transition-all font-medium"
        >
          <ArrowDownUp className="w-3.5 h-3.5" />
          <span>{ascending ? 'Oldest First' : 'Newest First'}</span>
        </button>
      </div>

      {sortedChapters.length === 0 ? (
        <div className="py-10 text-center text-xs text-gray-500">
          No chapters have been released yet. Stay tuned!
        </div>
      ) : (
        <div className="space-y-2">
          {sortedChapters.map((chapter) => (
            <Link
              key={chapter.id}
              id={`chapter-row-${chapter.chapter_number}`}
              to={`/read/${mangaSlug}/${chapter.slug}`}
              className="flex items-center justify-between p-3.5 bg-[#1A1A1D] hover:bg-[#202024] rounded-xl border border-white/5 hover:border-[#FF4D00]/40 transition-all group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-8 rounded-lg bg-[#121214] border border-white/5 flex items-center justify-center text-xs font-bold text-[#FF4D00] shrink-0 group-hover:bg-[#FF4D00] group-hover:text-white transition-colors">
                  #{chapter.chapter_number}
                </span>
                <div className="min-w-0">
                  <h4 className="text-sm font-medium text-white group-hover:text-[#FF4D00] transition-colors truncate">
                    {chapter.title || `Chapter ${chapter.chapter_number}`}
                  </h4>
                  {chapter.description && (
                    <p className="text-xs text-gray-400 truncate mt-0.5">{chapter.description}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-gray-400 shrink-0">
                <span className="hidden sm:flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDate(chapter.published_at || chapter.created_at)}
                </span>
                <span className="flex items-center gap-1 text-gray-400">
                  <Eye className="w-3.5 h-3.5" />
                  {formatNumber(chapter.views)}
                </span>
                {chapter.status !== 'published' && (
                  <Badge variant="warning">{chapter.status.toUpperCase()}</Badge>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
