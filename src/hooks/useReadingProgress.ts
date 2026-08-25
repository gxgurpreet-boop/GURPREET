// src/hooks/useReadingProgress.ts
import { useCallback } from 'react';
import { saveReadingProgress } from '../services/chapterService';
import { useAuth } from './useAuth';

export function useReadingProgress() {
  const { user } = useAuth();

  const updateProgress = useCallback(
    async (mangaId: string, chapterId: string, pageNumber: number, progressPercent: number) => {
      if (!user) return;
      try {
        await saveReadingProgress(user.id, mangaId, chapterId, pageNumber, progressPercent);
      } catch (err) {
        console.error('Failed to save reading progress:', err);
      }
    },
    [user]
  );

  return { updateProgress };
}
