// src/pages/Library.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  History,
  Tv,
  Users,
  BookOpen,
  ArrowRight,
  Sparkles,
  Layers,
  Clock,
} from 'lucide-react';
import { useLibrary } from '../hooks/useLibrary';
import { useAuth } from '../hooks/useAuth';
import { LoadingState } from '../components/ui/LoadingState';
import { EmptyState } from '../components/ui/EmptyState';
import { CreatorCard } from '../components/creator/CreatorCard';
import { Badge } from '../components/ui/Badge';
import { formatRelativeTime } from '../lib/utils';

export const Library: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { bookmarks, readingProgress, watchProgress, followedCreators, loading } = useLibrary();
  const [activeTab, setActiveTab] = useState<'bookmarks' | 'reading_history' | 'watch_history' | 'following'>('bookmarks');

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <EmptyState
          icon={<Bookmark className="w-8 h-8 text-indigo-400" />}
          title="Sign in to Access Your Library"
          description="Sync your reading bookmarks, chapter history, and followed creators across all your devices."
          action={
            <Link
              to="/login"
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md transition-colors"
            >
              Sign In to MangaVerse
            </Link>
          }
        />
      </div>
    );
  }

  if (loading) {
    return <LoadingState message="Loading your library bookmarks & history..." className="min-h-[70vh]" />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-16">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Personal Library
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          Manage your saved series, in-progress reading sessions, and favorite creators.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-2 overflow-x-auto scrollbar-none">
        <button
          id="tab-btn-bookmarks"
          onClick={() => setActiveTab('bookmarks')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'bookmarks'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Bookmarks ({bookmarks.length})</span>
        </button>

        <button
          id="tab-btn-history"
          onClick={() => setActiveTab('reading_history')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'reading_history'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Reading History ({readingProgress.length})</span>
        </button>

        <button
          id="tab-btn-watch"
          onClick={() => setActiveTab('watch_history')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'watch_history'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <Tv className="w-4 h-4" />
          <span>Watch History ({watchProgress.length})</span>
        </button>

        <button
          id="tab-btn-following"
          onClick={() => setActiveTab('following')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'following'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Followed Creators ({followedCreators.length})</span>
        </button>
      </div>

      {/* Tab 1: Bookmarks */}
      {activeTab === 'bookmarks' && (
        <div>
          {bookmarks.length === 0 ? (
            <EmptyState
              icon={<Bookmark className="w-7 h-7 text-indigo-400" />}
              title="No Bookmarked Content"
              description="Browse through manga, novels, or anime and tap bookmark to add them here."
              action={
                <Link
                  to="/manga"
                  className="px-5 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-medium rounded-xl transition-colors"
                >
                  Explore Manga
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
              {bookmarks.map((bm) => (
                <Link
                  key={bm.id}
                  to={`/${bm.content_type === 'manga' ? 'manga' : bm.content_type === 'book' ? 'books' : 'anime'}/${bm.content?.slug}`}
                  className="group bg-zinc-900/60 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 transition-all p-3 flex flex-col"
                >
                  <div className="aspect-[3/4] rounded-xl overflow-hidden bg-zinc-950 mb-3 relative">
                    <img
                      src={bm.content?.cover_url || bm.content?.poster_url || '/placeholder.svg'}
                      alt={bm.content?.title || 'Saved Item'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute top-2 left-2">
                      <Badge variant="primary" size="sm">
                        {bm.content_type.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                  <h4 className="text-xs font-semibold text-white group-hover:text-indigo-400 truncate">
                    {bm.content?.title || 'Content Title'}
                  </h4>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    Added {formatRelativeTime(bm.created_at)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Reading History */}
      {activeTab === 'reading_history' && (
        <div>
          {readingProgress.length === 0 ? (
            <EmptyState
              icon={<History className="w-7 h-7 text-indigo-400" />}
              title="No Reading History"
              description="Open any manga chapter or novel to automatically track your reading progress."
            />
          ) : (
            <div className="space-y-3">
              {readingProgress.map((item) => (
                <div
                  key={item.id}
                  className="p-4 bg-zinc-900/70 border border-zinc-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600/15 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">
                        {item.manga?.title || 'Manga Title'}
                      </h4>
                      <p className="text-xs text-zinc-400">
                        Last read: Chapter {item.chapter?.chapter_number || 1} • Page {item.last_page_number} ({item.progress_percentage}% completed)
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/read/${item.manga?.slug}/${item.chapter?.slug}`}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-sm flex items-center gap-1.5 shrink-0"
                  >
                    <span>Continue Reading</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Watch History */}
      {activeTab === 'watch_history' && (
        <div>
          {watchProgress.length === 0 ? (
            <EmptyState
              icon={<Tv className="w-7 h-7 text-indigo-400" />}
              title="No Watch History"
              description="Watch authorized anime streams to resume episodes right where you paused."
            />
          ) : (
            <div className="space-y-3">
              {watchProgress.map((item) => (
                <div
                  key={item.id}
                  className="p-4 bg-zinc-900/70 border border-zinc-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      {item.anime?.title || 'Anime Series'}
                    </h4>
                    <p className="text-xs text-zinc-400">
                      Episode {item.episode?.episode_number || 1} • Progress: {Math.floor(item.progress_seconds / 60)} minutes
                    </p>
                  </div>

                  <Link
                    to={`/anime/${item.anime?.slug}`}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-sm flex items-center gap-1.5"
                  >
                    <span>Resume Episode</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Followed Creators */}
      {activeTab === 'following' && (
        <div>
          {followedCreators.length === 0 ? (
            <EmptyState
              icon={<Users className="w-7 h-7 text-indigo-400" />}
              title="Not Following Any Creators"
              description="Follow artists to receive notifications whenever they publish new chapters or stories."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {followedCreators.map((creator) => (
                <CreatorCard key={creator.id} creator={creator} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
