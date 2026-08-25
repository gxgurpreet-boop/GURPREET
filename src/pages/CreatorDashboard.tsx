// src/pages/CreatorDashboard.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  PlusCircle,
  Eye,
  Heart,
  Users,
  Upload,
  BarChart2,
  Settings,
  Layers,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getMangaList } from '../services/mangaService';
import { getCreatorAnalytics } from '../services/analyticsService';
import { Manga } from '../types/manga';
import { formatNumber } from '../lib/utils';
import { Badge } from '../components/ui/Badge';
import { LoadingState } from '../components/ui/LoadingState';

export const CreatorDashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const [mangaList, setMangaList] = useState<Manga[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (!user) return;
      try {
        setLoading(true);
        const [res, analytics] = await Promise.all([
          getMangaList({ creatorId: user.id }),
          getCreatorAnalytics(user.id),
        ]);
        setMangaList(res.manga);
        setStats(analytics);
      } catch (err) {
        console.error('Failed to load creator dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user]);

  if (loading) {
    return <LoadingState message="Loading Creator Studio..." className="min-h-[70vh]" />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Creator Studio
            </h1>
            <Badge variant="primary">AUTHOR WORKSPACE</Badge>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Manage your serialized publications, track audience growth, and upload new chapters.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            id="btn-new-manga-series"
            to="/creator/manga/new"
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md flex items-center gap-1.5 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Manga Series</span>
          </Link>
        </div>
      </div>

      {/* Overview Analytics Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-1">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs font-medium">Total Chapter Reads</span>
              <Eye className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-bold text-white">{formatNumber(stats.totalReads)}</div>
            <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-medium">
              <TrendingUp className="w-3 h-3" /> +14.2% this month
            </span>
          </div>

          <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-1">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs font-medium">Community Followers</span>
              <Users className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl font-bold text-white">{formatNumber(stats.followersCount)}</div>
            <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-medium">
              <TrendingUp className="w-3 h-3" /> +320 new followers
            </span>
          </div>

          <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-1">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs font-medium">Published Series</span>
              <BookOpen className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold text-white">{mangaList.length}</div>
            <span className="text-[11px] text-zinc-400 font-medium">Manga & Webtoons</span>
          </div>

          <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-1">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs font-medium">Audience Likes</span>
              <Heart className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-2xl font-bold text-white">{formatNumber(stats.totalLikes)}</div>
            <span className="text-[11px] text-zinc-400 font-medium">Across all chapters</span>
          </div>
        </div>
      )}

      {/* Published Manga Series List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Your Series & Publications</h2>
          <Link
            to="/creator/analytics"
            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
          >
            <span>Detailed Analytics</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {mangaList.length === 0 ? (
          <div className="p-12 text-center bg-zinc-900/40 border border-zinc-800 rounded-2xl space-y-3">
            <BookOpen className="w-10 h-10 text-zinc-600 mx-auto" />
            <h3 className="text-base font-semibold text-white">No manga series published yet</h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              Create your first series to start uploading chapter pages and connecting with readers.
            </p>
            <Link
              to="/creator/manga/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl"
            >
              <PlusCircle className="w-4 h-4" />
              Create Series
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {mangaList.map((manga) => (
              <div
                key={manga.id}
                className="p-4 sm:p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={manga.cover_url || '/placeholder.svg'}
                    alt={manga.title}
                    className="w-16 h-20 sm:w-20 sm:h-24 object-cover rounded-xl bg-zinc-950 shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white">{manga.title}</h3>
                      <Badge variant={manga.status === 'completed' ? 'success' : 'primary'}>
                        {manga.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-xs text-zinc-400 line-clamp-1 max-w-md">
                      {manga.description}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-zinc-400 pt-1">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {formatNumber(manga.views)} Views
                      </span>
                      <span className="flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-indigo-400" />
                        {manga.chapters_count || 0} Chapters
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                  <Link
                    id={`btn-upload-chapter-${manga.slug}`}
                    to={`/creator/manga/${manga.id}/chapters/new`}
                    className="flex-1 md:flex-none px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Chapter</span>
                  </Link>

                  <Link
                    to={`/manga/${manga.slug}`}
                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-xl transition-colors"
                  >
                    View Public Page
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
