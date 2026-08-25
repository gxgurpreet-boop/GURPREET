// src/pages/BookDetails.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BookOpen, Star, Bookmark, BookmarkCheck, Share2, Layers, Clock } from 'lucide-react';
import { Book } from '../types/books';
import { getBookBySlug } from '../services/bookService';
import { toggleBookmark, checkIsBookmarked, rateContent } from '../services/commentService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/ToastContext';
import { CommentSection } from '../components/comments/CommentSection';
import { RatingStars } from '../components/ui/RatingStars';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { formatDate } from '../lib/utils';

export const BookDetails: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { success, error, info } = useToast();

  const [book, setBook] = useState<Book | null>(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [userRating, setUserRating] = useState(5);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!slug) return;
      try {
        setLoading(true);
        const data = await getBookBySlug(slug);
        if (data) {
          setBook(data);
          if (user) {
            const bm = await checkIsBookmarked(user.id, 'book', data.id);
            setIsBookmarked(bm);
          }
        }
      } catch (err) {
        console.error('Failed to load book:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug, user]);

  const handleToggleBookmark = async () => {
    if (!user || !book) {
      error('Please sign in to bookmark books.');
      return;
    }
    const bookmarked = await toggleBookmark(user.id, 'book', book.id);
    setIsBookmarked(bookmarked);
    success(bookmarked ? 'Book added to your library' : 'Removed from library');
  };

  const handleRateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !book) return;
    await rateContent(user.id, 'book', book.id, userRating);
    setRateModalOpen(false);
    success(`Thank you! Rated ${userRating} stars.`);
  };

  if (loading) {
    return <LoadingState message="Loading book details..." className="min-h-[70vh]" />;
  }

  if (!book) {
    return <ErrorState title="Book Not Found" message="This story is not available." />;
  }

  const firstChapter = book.chapters && book.chapters.length > 0 ? book.chapters[0] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-16">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="w-48 sm:w-60 md:w-72 shrink-0 aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border border-zinc-800 bg-zinc-900 mx-auto md:mx-0">
          <img
            src={book.cover_url || '/placeholder.svg'}
            alt={book.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="purple">ORIGINAL NOVEL</Badge>
            <Badge variant="primary">{book.status.toUpperCase()}</Badge>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white">
            {book.title}
          </h1>
          <p className="text-sm font-medium text-zinc-400">By {book.author_name}</p>

          <div className="flex items-center gap-4 py-2 border-y border-zinc-800/80 text-xs">
            <RatingStars rating={book.rating_average} />
            <span className="text-zinc-400">({book.rating_count} reviews)</span>
            <span className="text-zinc-500">•</span>
            <span className="text-zinc-300 font-medium">{book.chapters?.length || 1} Chapters</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {firstChapter ? (
              <Link
                id="btn-read-book-chapter"
                to={`/books/${book.slug}/read/${firstChapter.slug}`}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm shadow-md flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                <span>Read Chapter 1</span>
              </Link>
            ) : (
              <button disabled className="px-6 py-3 bg-zinc-800 text-zinc-500 rounded-xl text-sm">
                Coming Soon
              </button>
            )}

            <button
              id="btn-bookmark-book"
              onClick={handleToggleBookmark}
              className={`px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 border transition-colors ${
                isBookmarked
                  ? 'bg-indigo-950/60 border-indigo-700/60 text-indigo-300'
                  : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-200'
              }`}
            >
              {isBookmarked ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-indigo-400" />
                  <span>In Library</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" />
                  <span>Add to Library</span>
                </>
              )}
            </button>

            <button
              id="btn-rate-book"
              onClick={() => setRateModalOpen(true)}
              className="px-4 py-3 rounded-xl text-sm font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 flex items-center gap-1.5"
            >
              <Star className="w-4 h-4 text-amber-400" />
              <span>Rate</span>
            </button>
          </div>

          <div className="pt-2">
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Synopsis
            </h3>
            <p className="text-sm text-zinc-300 leading-relaxed max-w-3xl whitespace-pre-line">
              {book.description}
            </p>
          </div>
        </div>
      </div>

      {/* Chapters & Comments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <h3 className="font-semibold text-white text-base">Chapters ({book.chapters?.length || 0})</h3>
            <div className="space-y-2">
              {book.chapters?.map((ch) => (
                <Link
                  key={ch.id}
                  to={`/books/${book.slug}/read/${ch.slug}`}
                  className="flex items-center justify-between p-3.5 bg-zinc-950 hover:bg-zinc-800/80 border border-zinc-800/80 rounded-xl group transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-xs font-bold text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      {ch.chapter_number}
                    </span>
                    <span className="text-sm font-medium text-white group-hover:text-indigo-300">
                      {ch.title}
                    </span>
                  </div>
                  <span className="text-xs text-zinc-500">
                    {ch.word_count ? `${ch.word_count} words` : 'Full chapter'}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <CommentSection targetType="book" targetId={book.id} targetTitle={book.title} />
        </div>
      </div>

      {/* Rating modal */}
      <Modal isOpen={rateModalOpen} onClose={() => setRateModalOpen(false)} title="Rate Novel">
        <form onSubmit={handleRateSubmit} className="space-y-4 text-center">
          <RatingStars rating={userRating} interactive size="lg" onRate={(v) => setUserRating(v)} />
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRateModalOpen(false)}
              className="px-4 py-2 bg-zinc-800 text-zinc-300 rounded-lg text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold"
            >
              Submit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
