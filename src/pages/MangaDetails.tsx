// src/pages/MangaDetails.tsx
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  Star,
  Eye,
  BookOpen,
  Share2,
  Flag,
  UserPlus,
  UserCheck,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useMangaDetails } from '../hooks/useManga';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/ToastContext';
import { toggleFollow } from '../services/profileService';
import { submitReport } from '../services/analyticsService';
import { ChapterList } from '../components/manga/ChapterList';
import { CommentSection } from '../components/comments/CommentSection';
import { RatingStars } from '../components/ui/RatingStars';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { formatNumber, formatDate } from '../lib/utils';

export const MangaDetails: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user, profile } = useAuth();
  const { success, error, info } = useToast();
  const {
    manga,
    chapters,
    isBookmarked,
    loading,
    error: loadError,
    toggleBookmark,
    rateManga,
    refetch,
  } = useMangaDetails(slug);

  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [userRating, setUserRating] = useState(5);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState<'spam' | 'inappropriate' | 'harassment' | 'other'>('inappropriate');
  const [reportDetails, setReportDetails] = useState('');
  const [followingCreator, setFollowingCreator] = useState(false);

  if (loading) {
    return <LoadingState message="Loading manga details..." className="min-h-[70vh]" />;
  }

  if (loadError || !manga) {
    return (
      <ErrorState
        title="Manga Not Found"
        message="The manga series you are looking for does not exist or has been removed."
        onRetry={refetch}
      />
    );
  }

  const handleBookmarkClick = async () => {
    if (!user) {
      error('Please sign in to bookmark this manga.');
      return;
    }
    const bookmarked = await toggleBookmark();
    success(bookmarked ? 'Added to your library bookmarks' : 'Removed from bookmarks');
  };

  const handleRateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      error('Please sign in to rate.');
      return;
    }
    await rateManga(userRating);
    setRateModalOpen(false);
    success(`Thank you! Rated ${userRating} stars.`);
  };

  const handleFollowCreator = async () => {
    if (!user || !manga.creator_id) {
      error('Please sign in to follow creators.');
      return;
    }
    const nowFollowing = await toggleFollow(user.id, 'creator', manga.creator_id);
    setFollowingCreator(nowFollowing);
    success(nowFollowing ? 'Following creator' : 'Unfollowed creator');
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    info('Manga link copied to clipboard!');
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    try {
      await submitReport(
        user.id,
        profile.username,
        'manga',
        manga.id,
        manga.title,
        {
          reason: reportReason,
          description: reportDetails || 'Flagged for content guidelines review.',
        }
      );
      setReportModalOpen(false);
      setReportDetails('');
      success('Thank you for helping keep MangaVerse safe. Report received.');
    } catch (err: any) {
      error(err.message || 'Failed to submit report');
    }
  };

  const firstChapter = chapters.length > 0 ? chapters[chapters.length - 1] : null;

  return (
    <div className="space-y-8 pb-16">
      {/* 1. Backdrop Banner */}
      <div className="relative w-full h-64 sm:h-80 md:h-96 overflow-hidden bg-zinc-950">
        <img
          src={manga.banner_url || manga.cover_url}
          alt={manga.title}
          className="w-full h-full object-cover opacity-25 filter blur-sm scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />
      </div>

      {/* 2. Main Details Header Card */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-36 sm:-mt-48 relative z-10">
        <div className="flex flex-col md:flex-row gap-6 sm:gap-8 items-start">
          {/* Cover Art */}
          <div className="w-48 sm:w-60 md:w-72 shrink-0 aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border border-zinc-800 bg-zinc-900 mx-auto md:mx-0">
            <img
              src={manga.cover_url || '/placeholder.svg'}
              alt={manga.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/placeholder.svg';
              }}
            />
          </div>

          {/* Metadata & Actions */}
          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={manga.status === 'completed' ? 'success' : 'primary'} size="md">
                {manga.status.toUpperCase()}
              </Badge>
              {manga.content_rating === 'mature' && (
                <Badge variant="warning" size="md">
                  18+ MATURE
                </Badge>
              )}
              <span className="text-xs text-zinc-400">
                Released {manga.release_year || 2024}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight">
              {manga.title}
            </h1>

            {/* Creator link */}
            {manga.creator && (
              <div className="flex items-center gap-3 pt-1">
                <Link
                  to={`/profile/${manga.creator.username}`}
                  className="flex items-center gap-2 group"
                >
                  <img
                    src={manga.creator.avatar_url || 'https://api.dicebear.com/7.x/bottts/svg?seed=user'}
                    alt={manga.creator.display_name}
                    className="w-8 h-8 rounded-full object-cover bg-zinc-800 border border-zinc-700"
                  />
                  <div>
                    <span className="text-xs font-semibold text-zinc-200 group-hover:text-indigo-400 transition-colors">
                      {manga.creator.display_name}
                    </span>
                    <span className="text-[11px] text-zinc-500 block">
                      @{manga.creator.username}
                    </span>
                  </div>
                </Link>

                <button
                  id="btn-follow-manga-creator"
                  onClick={handleFollowCreator}
                  className="px-2.5 py-1 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors flex items-center gap-1"
                >
                  {followingCreator ? (
                    <>
                      <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      Follow
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Stats Bar */}
            <div className="flex flex-wrap items-center gap-6 py-2 border-y border-zinc-800/80 text-xs">
              <div className="flex items-center gap-1.5">
                <RatingStars rating={manga.rating_average} />
                <span className="text-zinc-400">({formatNumber(manga.rating_count)} ratings)</span>
              </div>
              <div className="flex items-center gap-1 text-zinc-300 font-medium">
                <Eye className="w-4 h-4 text-zinc-500" />
                <span>{formatNumber(manga.views)} Total Views</span>
              </div>
              <div className="flex items-center gap-1 text-zinc-300 font-medium">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>{chapters.length} Released Chapters</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {firstChapter ? (
                <Link
                  id="btn-read-first-chapter"
                  to={`/read/${manga.slug}/${firstChapter.slug}`}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all transform hover:-translate-y-0.5"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Start Reading Chapter 1</span>
                </Link>
              ) : (
                <button
                  disabled
                  className="px-6 py-3 bg-zinc-800 text-zinc-500 font-semibold rounded-xl text-sm cursor-not-allowed"
                >
                  No Chapters Available
                </button>
              )}

              <button
                id="btn-toggle-bookmark"
                onClick={handleBookmarkClick}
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
                id="btn-rate-manga"
                onClick={() => setRateModalOpen(true)}
                className="px-3.5 py-3 rounded-xl text-sm font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 flex items-center gap-1.5 transition-colors"
              >
                <Star className="w-4 h-4 text-amber-400" />
                <span>Rate</span>
              </button>

              <button
                id="btn-share-manga"
                onClick={handleShare}
                className="p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white transition-colors"
                title="Share link"
              >
                <Share2 className="w-4 h-4" />
              </button>

              <button
                id="btn-report-manga"
                onClick={() => setReportModalOpen(true)}
                className="p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-amber-400 transition-colors"
                title="Report issue"
              >
                <Flag className="w-4 h-4" />
              </button>
            </div>

            {/* Synopsis */}
            <div className="pt-2">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Synopsis
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed max-w-3xl whitespace-pre-line">
                {manga.description}
              </p>
            </div>

            {/* Genres */}
            <div className="flex flex-wrap gap-2 pt-2">
              {manga.genres?.map((g) => (
                <Link
                  key={g.id}
                  to={`/manga?genre=${g.slug}`}
                  className="px-3 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-xs font-medium text-zinc-300 hover:text-white transition-colors"
                >
                  {g.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Chapters & Comments Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6">
        <div className="lg:col-span-2 space-y-8">
          <ChapterList chapters={chapters} mangaSlug={manga.slug} />
          <CommentSection targetType="manga" targetId={manga.id} targetTitle={manga.title} />
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <h3 className="font-semibold text-white text-sm pb-3 border-b border-zinc-800">
              Series Information
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">Status</span>
                <span className="font-semibold text-zinc-200 capitalize">{manga.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Rating</span>
                <span className="font-semibold text-zinc-200 capitalize">{manga.content_rating}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Created</span>
                <span className="font-semibold text-zinc-200">{formatDate(manga.created_at)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Published By</span>
                <span className="font-semibold text-zinc-200">{manga.creator?.display_name || 'Independent'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rate Modal */}
      <Modal isOpen={rateModalOpen} onClose={() => setRateModalOpen(false)} title="Rate this Series">
        <form onSubmit={handleRateSubmit} className="space-y-5 text-center">
          <p className="text-xs text-zinc-400">
            How would you rate the artwork, narrative, and character progression of {manga.title}?
          </p>

          <div className="flex justify-center py-2">
            <RatingStars
              rating={userRating}
              interactive
              size="lg"
              onRate={(val) => setUserRating(val)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRateModalOpen(false)}
              className="px-4 py-2 bg-zinc-800 text-zinc-300 rounded-lg text-xs font-medium hover:bg-zinc-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold"
            >
              Submit Rating
            </button>
          </div>
        </form>
      </Modal>

      {/* Report Modal */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Content to Moderation Team"
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Reason for Report</label>
            <select
              value={reportReason}
              onChange={(e: any) => setReportReason(e.target.value)}
              className="w-full p-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="inappropriate">Inappropriate / Unmarked Mature Content</option>
              <option value="spam">Spam / Low Quality / Fraud</option>
              <option value="harassment">Hate Speech or Harassment</option>
              <option value="other">Other Guideline Violation</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Details</label>
            <textarea
              rows={3}
              placeholder="Describe the issue in detail..."
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setReportModalOpen(false)}
              className="px-4 py-2 bg-zinc-800 text-zinc-300 rounded-lg text-xs font-medium hover:bg-zinc-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold"
            >
              Send Report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
