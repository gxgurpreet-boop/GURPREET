// src/pages/Reader.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  Settings2,
  MessageSquare,
  BookOpen,
  Sliders,
  Check,
} from 'lucide-react';
import { Manga, Chapter, ChapterPage } from '../types/manga';
import { getMangaBySlug } from '../services/mangaService';
import { getChapters, getChapterPages } from '../services/chapterService';
import { useReadingProgress } from '../hooks/useReadingProgress';
import { CommentSection } from '../components/comments/CommentSection';
import { Modal } from '../components/ui/Modal';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';

export const Reader: React.FC = () => {
  const { mangaSlug, chapterSlug } = useParams<{ mangaSlug: string; chapterSlug: string }>();
  const navigate = useNavigate();
  const { updateProgress } = useReadingProgress();

  const [manga, setManga] = useState<Manga | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null);
  const [pages, setPages] = useState<ChapterPage[]>([]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Reader Customization State
  const [readingMode, setReadingMode] = useState<'vertical' | 'paged'>('vertical');
  const [pageDirection, setPageDirection] = useState<'ltr' | 'rtl'>('ltr');
  const [fitMode, setFitMode] = useState<'width' | 'height' | 'original'>('width');
  const [zoomLevel, setZoomLevel] = useState(100);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showCommentsModal, setShowCommentsModal] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const hideControlsTimer = useRef<any>(null);

  // Load Chapter & Pages
  const loadData = useCallback(async () => {
    if (!mangaSlug || !chapterSlug) return;
    try {
      setLoading(true);
      setError(null);
      const m = await getMangaBySlug(mangaSlug);
      if (!m) throw new Error('Manga series not found.');
      setManga(m);

      const chs = await getChapters(m.id);
      setChapters(chs);

      const ch = chs.find((c) => c.slug === chapterSlug) || chs[0];
      if (!ch) throw new Error('Chapter not found.');
      setCurrentChapter(ch);

      const pgs = await getChapterPages(ch.id);
      setPages(pgs);
      setCurrentPageIndex(0);

      // Save initial reading progress
      updateProgress(m.id, ch.id, 1, 0);
    } catch (err: any) {
      setError(err.message || 'Failed to load chapter');
    } finally {
      setLoading(false);
    }
  }, [mangaSlug, chapterSlug, updateProgress]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Fullscreen change event
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'ArrowRight' || e.key === 'd') {
        goToNextPage();
      } else if (e.key === 'ArrowLeft' || e.key === 'a') {
        goToPrevPage();
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      } else if (e.key === 'm' || e.key === 'M') {
        setReadingMode((prev) => (prev === 'vertical' ? 'paged' : 'vertical'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPageIndex, pages, readingMode]);

  // Autohide top/bottom controls
  const handleMouseMove = () => {
    setShowControls(true);
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    hideControlsTimer.current = setTimeout(() => {
      setShowControls(false);
    }, 4000);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const currentChapterIdx = chapters.findIndex((c) => c.id === currentChapter?.id);
  const nextChapter = currentChapterIdx > 0 ? chapters[currentChapterIdx - 1] : null;
  const prevChapter = currentChapterIdx < chapters.length - 1 ? chapters[currentChapterIdx + 1] : null;

  const goToNextPage = () => {
    if (currentPageIndex < pages.length - 1) {
      const nextIdx = currentPageIndex + 1;
      setCurrentPageIndex(nextIdx);
      if (manga && currentChapter) {
        const percent = Math.round(((nextIdx + 1) / pages.length) * 100);
        updateProgress(manga.id, currentChapter.id, nextIdx + 1, percent);
      }
    } else if (nextChapter && manga) {
      navigate(`/read/${manga.slug}/${nextChapter.slug}`);
    }
  };

  const goToPrevPage = () => {
    if (currentPageIndex > 0) {
      const prevIdx = currentPageIndex - 1;
      setCurrentPageIndex(prevIdx);
      if (manga && currentChapter) {
        const percent = Math.round(((prevIdx + 1) / pages.length) * 100);
        updateProgress(manga.id, currentChapter.id, prevIdx + 1, percent);
      }
    } else if (prevChapter && manga) {
      navigate(`/read/${manga.slug}/${prevChapter.slug}`);
    }
  };

  if (loading) {
    return <LoadingState message="Loading high-resolution pages..." className="min-h-screen bg-zinc-950" />;
  }

  if (error || !manga || !currentChapter) {
    return (
      <ErrorState
        title="Unable to Load Chapter"
        message={error || 'An error occurred.'}
        onRetry={loadData}
        className="min-h-screen bg-zinc-950"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-screen bg-zinc-950 text-zinc-100 flex flex-col select-none overflow-x-hidden"
    >
      {/* 1. Floating Top Bar */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800 px-4 py-3 flex items-center justify-between transition-transform duration-300 ${
          showControls ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="flex items-center gap-3">
          <Link
            id="reader-btn-back"
            to={`/manga/${manga.slug}`}
            className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-colors"
            title="Back to series details"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-sm font-semibold text-white truncate max-w-xs sm:max-w-md">
              {manga.title}
            </h2>
            <p className="text-xs text-zinc-400">
              Chapter {currentChapter.chapter_number}: {currentChapter.title}
            </p>
          </div>
        </div>

        {/* Chapter Switcher & Settings */}
        <div className="flex items-center gap-2">
          {/* Chapter select */}
          <select
            id="reader-chapter-select"
            value={currentChapter.slug}
            onChange={(e) => navigate(`/read/${manga.slug}/${e.target.value}`)}
            className="hidden sm:block px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
          >
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.slug}>
                Ch. {ch.chapter_number}: {ch.title}
              </option>
            ))}
          </select>

          <button
            id="reader-btn-comments"
            onClick={() => setShowCommentsModal(true)}
            className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-colors relative"
            title="Chapter comments"
          >
            <MessageSquare className="w-5 h-5" />
          </button>

          <button
            id="reader-btn-settings"
            onClick={() => setShowSettingsModal(true)}
            className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-colors"
            title="Reader Display Settings"
          >
            <Sliders className="w-5 h-5" />
          </button>

          <button
            id="reader-btn-fullscreen"
            onClick={toggleFullscreen}
            className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-colors"
            title={isFullscreen ? 'Exit Fullscreen (F)' : 'Fullscreen (F)'}
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* 2. Main Reader Canvas Container */}
      <main className="flex-1 flex flex-col items-center justify-center pt-16 pb-20 px-2">
        {pages.length === 0 ? (
          <div className="py-20 text-center text-zinc-500 text-sm">
            No pages have been uploaded to this chapter yet.
          </div>
        ) : readingMode === 'vertical' ? (
          /* Webtoon Vertical Continuous Stream */
          <div
            className="flex flex-col items-center space-y-1 mx-auto transition-all"
            style={{
              maxWidth:
                fitMode === 'width'
                  ? `${Math.min(zoomLevel * 8, 900)}px`
                  : fitMode === 'height'
                  ? '700px'
                  : '800px',
            }}
          >
            {pages.map((page, idx) => (
              <div key={page.id} className="w-full relative group">
                <img
                  src={page.image_url}
                  alt={`Page ${page.page_number}`}
                  loading="lazy"
                  className="w-full h-auto block rounded-sm shadow-md bg-zinc-900"
                />
                <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/60 backdrop-blur-sm text-[10px] text-zinc-400 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  {page.page_number} / {pages.length}
                </span>
              </div>
            ))}

            {/* End of Chapter Ribbon */}
            <div className="w-full py-12 text-center space-y-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl mt-8 p-6">
              <h3 className="text-base font-semibold text-white">
                You've completed Chapter {currentChapter.chapter_number}!
              </h3>
              <div className="flex flex-wrap justify-center gap-3">
                {nextChapter && (
                  <Link
                    id="btn-next-chapter-end"
                    to={`/read/${manga.slug}/${nextChapter.slug}`}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md transition-colors"
                  >
                    Read Next: Chapter {nextChapter.chapter_number} →
                  </Link>
                )}
                <Link
                  to={`/manga/${manga.slug}`}
                  className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-xl transition-colors"
                >
                  Return to Series Details
                </Link>
              </div>
            </div>
          </div>
        ) : (
          /* Single / Paged View */
          <div className="flex-1 flex flex-col items-center justify-center w-full max-w-4xl relative">
            <div
              className="relative max-h-[82vh] flex items-center justify-center cursor-pointer"
              onClick={goToNextPage}
            >
              <img
                src={pages[currentPageIndex]?.image_url}
                alt={`Page ${pages[currentPageIndex]?.page_number}`}
                className="max-h-[82vh] w-auto object-contain rounded-lg shadow-2xl bg-zinc-900"
              />
            </div>

            {/* Paged Navigation Arrows */}
            <div className="flex items-center justify-between w-full max-w-md mt-4 text-xs text-zinc-400">
              <button
                id="btn-prev-page"
                onClick={goToPrevPage}
                className="flex items-center gap-1 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev Page</span>
              </button>

              <span className="font-semibold text-zinc-200">
                Page {currentPageIndex + 1} of {pages.length}
              </span>

              <button
                id="btn-next-page"
                onClick={goToNextPage}
                className="flex items-center gap-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-sm transition-colors"
              >
                <span>Next Page</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* 3. Floating Bottom Navigation Bar */}
      <footer
        className={`fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/90 backdrop-blur-md border-t border-zinc-800 px-4 py-2.5 flex items-center justify-between transition-transform duration-300 ${
          showControls ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="flex items-center gap-2">
          {prevChapter ? (
            <Link
              id="reader-btn-prev-chapter"
              to={`/read/${manga.slug}/${prevChapter.slug}`}
              className="flex items-center gap-1 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs rounded-xl transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ch. {prevChapter.chapter_number}</span>
            </Link>
          ) : (
            <span className="text-xs text-zinc-600 px-2">First Chapter</span>
          )}
        </div>

        {/* Zoom & Quick Mode Controls */}
        <div className="flex items-center gap-3 text-xs">
          <button
            onClick={() => setZoomLevel((prev) => Math.max(prev - 10, 60))}
            className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-zinc-400 font-mono">{zoomLevel}%</span>
          <button
            onClick={() => setZoomLevel((prev) => Math.min(prev + 10, 160))}
            className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {nextChapter ? (
            <Link
              id="reader-btn-next-chapter"
              to={`/read/${manga.slug}/${nextChapter.slug}`}
              className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-sm transition-colors"
            >
              <span className="hidden sm:inline">Ch. {nextChapter.chapter_number}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <span className="text-xs text-zinc-600 px-2">Latest Chapter</span>
          )}
        </div>
      </footer>

      {/* Reader Settings Modal */}
      <Modal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        title="Reader Display Settings"
      >
        <div className="space-y-5 text-sm">
          {/* Reading Mode */}
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Reading Layout
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                id="btn-mode-vertical"
                onClick={() => setReadingMode('vertical')}
                className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold transition-colors ${
                  readingMode === 'vertical'
                    ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                <span>Vertical Webtoon (Continuous)</span>
                {readingMode === 'vertical' && <Check className="w-4 h-4 text-indigo-400" />}
              </button>

              <button
                id="btn-mode-paged"
                onClick={() => setReadingMode('paged')}
                className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold transition-colors ${
                  readingMode === 'paged'
                    ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                <span>Single Page (Pagination)</span>
                {readingMode === 'paged' && <Check className="w-4 h-4 text-indigo-400" />}
              </button>
            </div>
          </div>

          {/* Fit Mode */}
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Width Fitting
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['width', 'height', 'original'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setFitMode(mode)}
                  className={`p-2.5 rounded-xl border text-xs capitalize font-medium transition-colors ${
                    fitMode === mode
                      ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300 font-semibold'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  Fit {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 text-xs text-zinc-500 space-y-1">
            <p className="font-medium text-zinc-400">Keyboard Shortcuts:</p>
            <p>• Right Arrow / Space: Next Page</p>
            <p>• Left Arrow: Previous Page</p>
            <p>• F: Toggle Fullscreen</p>
            <p>• M: Toggle Reading Mode</p>
          </div>
        </div>
      </Modal>

      {/* Chapter Comments Modal */}
      <Modal
        isOpen={showCommentsModal}
        onClose={() => setShowCommentsModal(false)}
        title={`Chapter ${currentChapter.chapter_number} Discussion`}
        maxWidth="max-w-2xl"
      >
        <CommentSection
          targetType="chapter"
          targetId={currentChapter.id}
          targetTitle={`Ch. ${currentChapter.chapter_number}: ${currentChapter.title}`}
        />
      </Modal>
    </div>
  );
};
