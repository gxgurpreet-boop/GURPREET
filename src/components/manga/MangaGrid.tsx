// src/components/manga/MangaGrid.tsx
import React from 'react';
import { Manga } from '../../types/manga';
import { MangaCard } from './MangaCard';
import { EmptyState } from '../ui/EmptyState';

interface MangaGridProps {
  mangaList: Manga[];
  emptyMessage?: string;
}

export const MangaGrid: React.FC<MangaGridProps> = ({
  mangaList,
  emptyMessage = 'No manga found matching your criteria.',
}) => {
  if (mangaList.length === 0) {
    return (
      <EmptyState
        title="No Titles Found"
        description={emptyMessage}
      />
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
      {mangaList.map((manga) => (
        <MangaCard key={manga.id} manga={manga} />
      ))}
    </div>
  );
};
