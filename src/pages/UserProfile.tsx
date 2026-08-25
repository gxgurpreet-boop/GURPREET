// src/pages/UserProfile.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  UserCheck,
  UserPlus,
  Globe,
  Twitter,
  Calendar,
  BookOpen,
  Users,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useProfile } from '../hooks/useProfile';
import { useAuth } from '../hooks/useAuth';
import { getMangaList } from '../services/mangaService';
import { Manga } from '../types/manga';
import { MangaGrid } from '../components/manga/MangaGrid';
import { Badge } from '../components/ui/Badge';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { formatNumber, formatDate } from '../lib/utils';
import { useToast } from '../components/ui/ToastContext';

export const UserProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser } = useAuth();
  const { profile, loading, error, isFollowing, toggleFollow, refetch } = useProfile(username);
  const { success, error: toastError } = useToast();

  const [creatorManga, setCreatorManga] = useState<Manga[]>([]);
  const [activeTab, setActiveTab] = useState<'manga' | 'about'>('manga');

  useEffect(() => {
    const loadWorks = async () => {
      if (!profile) return;
      try {
        const res = await getMangaList({ creatorId: profile.id });
        setCreatorManga(res.manga);
      } catch (err) {
        console.error(err);
      }
    };
    loadWorks();
  }, [profile]);

  const handleFollowClick = async () => {
    if (!currentUser) {
      toastError('Please sign in to follow creators.');
      return;
    }
    const followed = await toggleFollow();
    success(followed ? `Following @${profile?.username}` : `Unfollowed @${profile?.username}`);
  };

  if (loading) {
    return <LoadingState message="Loading profile..." className="min-h-[70vh]" />;
  }

  if (error || !profile) {
    return <ErrorState title="User Not Found" message="The specified user profile does not exist." onRetry={refetch} />;
  }

  const isOwnProfile = currentUser?.id === profile.id;

  return (
    <div className="space-y-8 pb-16">
      {/* Banner */}
      <div className="relative w-full h-48 sm:h-64 bg-gradient-to-r from-indigo-900 via-zinc-900 to-purple-900">
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* Profile Card Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
        <div className="bg-zinc-900/90 backdrop-blur-md border border-zinc-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-end justify-between gap-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <img
              src={profile.avatar_url || 'https://api.dicebear.com/7.x/bottts/svg?seed=user'}
              alt={profile.display_name}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-4 border-zinc-900 bg-zinc-800 shadow-xl"
            />
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {profile.display_name}
                </h1>
                <Badge
                  variant={
                    profile.role === 'admin'
                      ? 'purple'
                      : profile.role === 'creator'
                      ? 'primary'
                      : 'default'
                  }
                >
                  {profile.role.toUpperCase()}
                </Badge>
              </div>
              <p className="text-xs text-zinc-400">@{profile.username}</p>

              <div className="flex items-center gap-4 text-xs text-zinc-400 pt-1">
                <span className="flex items-center gap-1 font-semibold text-white">
                  <Users className="w-3.5 h-3.5 text-indigo-400" />
                  {formatNumber(profile.followers_count || 0)} Followers
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Joined {formatDate(profile.created_at)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {isOwnProfile ? (
              <Link
                to="/settings"
                className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold rounded-xl border border-zinc-700 transition-colors"
              >
                Edit Profile
              </Link>
            ) : (
              <button
                id="btn-profile-follow"
                onClick={handleFollowClick}
                className={`px-6 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-md transition-colors ${
                  isFollowing
                    ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border border-zinc-700'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {isFollowing ? (
                  <>
                    <UserCheck className="w-4 h-4 text-emerald-400" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Follow Creator</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
          <button
            onClick={() => setActiveTab('manga')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'manga'
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            Published Series ({creatorManga.length})
          </button>
          <button
            onClick={() => setActiveTab('about')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'about'
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            About & Bio
          </button>
        </div>

        {activeTab === 'manga' ? (
          <MangaGrid
            mangaList={creatorManga}
            emptyMessage="This creator hasn't published any series yet."
          />
        ) : (
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 max-w-2xl space-y-4">
            <h3 className="font-semibold text-white text-base">Creator Biography</h3>
            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
              {profile.bio || 'No bio provided yet.'}
            </p>

            <div className="pt-4 border-t border-zinc-800 flex items-center gap-4 text-xs text-zinc-400">
              {profile.website && (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:text-indigo-400 transition-colors"
                >
                  <Globe className="w-4 h-4" />
                  <span>Website</span>
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
