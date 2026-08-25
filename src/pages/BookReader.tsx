// src/pages/BookReader.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Sliders,
  Type,
  Sun,
  Moon,
  BookOpen,
} from 'lucide-react';
import { Book, BookChapter } from '../types/books';
import { getBookBySlug } from '../services/bookService';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { Modal } from '../components/ui/Modal';

export const BookReader: React.FC = () => {
  const { bookSlug, chapterSlug } = useParams<{ bookSlug: string; chapterSlug: string }>();
  const navigate = useNavigate();

  const [book, setBook] = useState<Book | null>(null);
  const [chapter, setChapter] = useState<BookChapter | null>(null);
  const [loading, setLoading] = useState(true);

  // Reader Appearance state
  const [fontSize, setFontSize] = useState<number>(18);
  const [fontFamily, setFontFamily] = useState<'serif' | 'sans'>('serif');
  const [theme, setTheme] = useState<'dark' | 'sepia' | 'light'>('dark');
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!bookSlug || !chapterSlug) return;
      try {
        setLoading(true);
        const data = await getBookBySlug(bookSlug);
        if (data) {
          setBook(data);
          const ch = data.chapters?.find((c) => c.slug === chapterSlug) || data.chapters?.[0];
          setChapter(ch || null);
        }
      } catch (err) {
        console.error('Failed to load book reader:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [bookSlug, chapterSlug]);

  if (loading) {
    return <LoadingState message="Loading novel chapter..." className="min-h-screen bg-zinc-950" />;
  }

  if (!book || !chapter) {
    return <ErrorState title="Chapter Not Found" message="The requested chapter could not be loaded." />;
  }

  const chapters = book.chapters || [];
  const currentIdx = chapters.findIndex((c) => c.id === chapter.id);
  const nextChapter = currentIdx < chapters.length - 1 ? chapters[currentIdx + 1] : null;
  const prevChapter = currentIdx > 0 ? chapters[currentIdx - 1] : null;

  const themeClasses = {
    dark: 'bg-zinc-950 text-zinc-200',
    sepia: 'bg-[#f4ecd8] text-[#5b4636]',
    light: 'bg-zinc-100 text-zinc-900',
  };

  return (
    <div className={`min-h-screen transition-colors duration-200 flex flex-col ${themeClasses[theme]}`}>
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800 px-4 py-3 flex items-center justify-between text-zinc-100">
        <div className="flex items-center gap-3">
          <Link
            to={`/books/${book.slug}`}
            className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-sm font-semibold truncate max-w-xs">{book.title}</h2>
            <p className="text-xs text-zinc-400">Chapter {chapter.chapter_number}: {chapter.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white"
            title="Formatting Settings"
          >
            <Sliders className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Chapter Content Container */}
      <main className="flex-1 max-w-3xl mx-auto px-6 py-12 w-full">
        <div className="mb-10 text-center space-y-2 border-b border-zinc-800/40 pb-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Chapter {chapter.chapter_number}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{chapter.title}</h1>
        </div>

        {/* Text Story paragraphs */}
        <div
          className={`space-y-6 leading-relaxed ${
            fontFamily === 'serif' ? 'font-serif' : 'font-sans'
          }`}
          style={{ fontSize: `${fontSize}px` }}
        >
          {chapter.content.split('\n\n').map((para, i) => (
            <p key={i} className="indent-4 leading-loose">
              {para.trim()}
            </p>
          ))}
        </div>

        {/* Chapter Switcher Controls */}
        <div className="mt-16 pt-8 border-t border-zinc-800/60 flex items-center justify-between">
          {prevChapter ? (
            <Link
              to={`/books/${book.slug}/read/${prevChapter.slug}`}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 rounded-xl text-xs font-semibold text-zinc-200"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Chapter</span>
            </Link>
          ) : (
            <div />
          )}

          {nextChapter && (
            <Link
              to={`/books/${book.slug}/read/${nextChapter.slug}`}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold text-white shadow-md"
            >
              <span>Next Chapter</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </main>

      {/* Novel Typography Settings Modal */}
      <Modal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        title="Novel Reader Display"
      >
        <div className="space-y-5 text-sm text-zinc-100">
          {/* Theme */}
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase mb-2">
              Color Theme
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setTheme('dark')}
                className={`p-3 rounded-xl border text-xs font-semibold ${
                  theme === 'dark'
                    ? 'bg-zinc-950 border-indigo-500 text-white'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                }`}
              >
                Dark
              </button>
              <button
                onClick={() => setTheme('sepia')}
                className={`p-3 rounded-xl border text-xs font-semibold bg-[#f4ecd8] text-[#5b4636] ${
                  theme === 'sepia' ? 'border-amber-600 ring-2 ring-amber-600/40' : 'border-transparent'
                }`}
              >
                Sepia
              </button>
              <button
                onClick={() => setTheme('light')}
                className={`p-3 rounded-xl border text-xs font-semibold bg-white text-zinc-900 ${
                  theme === 'light' ? 'border-indigo-600 ring-2 ring-indigo-600/40' : 'border-zinc-300'
                }`}
              >
                Light
              </button>
            </div>
          </div>

          {/* Font Family */}
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase mb-2">
              Typeface
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setFontFamily('serif')}
                className={`p-3 rounded-xl border font-serif text-sm ${
                  fontFamily === 'serif'
                    ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                }`}
              >
                Merriweather (Serif)
              </button>
              <button
                onClick={() => setFontFamily('sans')}
                className={`p-3 rounded-xl border font-sans text-sm ${
                  fontFamily === 'sans'
                    ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                }`}
              >
                Sans-Serif Modern
              </button>
            </div>
          </div>

          {/* Font Size */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase">Font Size</label>
              <span className="text-xs text-zinc-400">{fontSize}px</span>
            </div>
            <input
              type="range"
              min={14}
              max={28}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
