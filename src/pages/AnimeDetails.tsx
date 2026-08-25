// src/pages/AnimeDetails.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Tv,
  ShieldCheck,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Share2,
  Clock,
} from 'lucide-react';
import { Anime, AnimeEpisode } from '../types/anime';
import { getAnimeBySlug, saveWatchProgress } from '../services/animeService';
import { toggleBookmark, checkIsBookmarked } from '../services/commentService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/ToastContext';
import { CommentSection } from '../components/comments/CommentSection';
import { Badge } from '../components/ui/Badge';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';

export const AnimeDetails: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { success, error, info } = useToast();

  const [anime, setAnime] = useState<Anime | null>(null);
  const [selectedEpisode, setSelectedEpisode] = useState<AnimeEpisode | null>(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const loadAnime = async () => {
      if (!slug) return;
      try {
        setLoading(true);
        const data = await getAnimeBySlug(slug);
        if (data) {
          setAnime(data);
          if (data.episodes && data.episodes.length > 0) {
            setSelectedEpisode(data.episodes[0]);
          }
          if (user) {
            const bm = await checkIsBookmarked(user.id, 'anime', data.id);
            setIsBookmarked(bm);
          }
        }
      } catch (err) {
        console.error('Failed to load anime:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAnime();
  }, [slug, user]);

  const handleTogglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
    setDuration(videoRef.current.duration || 0);

    // Save watch progress periodically (every 10s or when > 5s)
    if (user && anime && selectedEpisode && Math.floor(videoRef.current.currentTime) % 10 === 0) {
      saveWatchProgress(
        user.id,
        anime.id,
        selectedEpisode.id,
        Math.floor(videoRef.current.currentTime),
        videoRef.current.currentTime >= (videoRef.current.duration - 15)
      );
    }
  };

  const handleToggleBookmark = async () => {
    if (!user || !anime) {
      error('Please sign in to bookmark anime.');
      return;
    }
    const bookmarked = await toggleBookmark(user.id, 'anime', anime.id);
    setIsBookmarked(bookmarked);
    success(bookmarked ? 'Anime added to your watchlist' : 'Removed from watchlist');
  };

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (loading) {
    return <LoadingState message="Loading episode player..." className="min-h-[70vh]" />;
  }

  if (!anime) {
    return <ErrorState title="Anime Not Found" message="This title is not available." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8 pb-16">
      {/* Video Player Box */}
      <div className="bg-black rounded-3xl overflow-hidden shadow-2xl border border-zinc-800 relative group aspect-video max-h-[640px] w-full flex items-center justify-center">
        {selectedEpisode?.video_url ? (
          <video
            ref={videoRef}
            src={selectedEpisode.video_url}
            poster={selectedEpisode.thumbnail_url || anime.poster_url}
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => setIsPlaying(false)}
            className="w-full h-full object-contain"
            onClick={handleTogglePlay}
          />
        ) : (
          <div className="text-center p-8">
            <Tv className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <p className="text-sm text-zinc-400">Stream stream not available.</p>
          </div>
        )}

        {/* Video Overlay Play Controls */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4 pointer-events-none">
          <div className="flex items-center justify-between text-xs text-white">
            <span className="font-semibold bg-black/60 px-3 py-1 rounded-md backdrop-blur-sm">
              {anime.title} — Episode {selectedEpisode?.episode_number}: {selectedEpisode?.title}
            </span>
            <div className="flex items-center gap-1 bg-emerald-950/80 border border-emerald-800/60 px-2 py-0.5 rounded text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Official License</span>
            </div>
          </div>

          <div className="pointer-events-auto flex flex-col gap-2">
            {/* Progress Bar */}
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={(e) => {
                if (videoRef.current) {
                  videoRef.current.currentTime = Number(e.target.value);
                  setCurrentTime(Number(e.target.value));
                }
              }}
              className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />

            <div className="flex items-center justify-between text-white text-xs">
              <div className="flex items-center gap-3">
                <button
                  id="player-btn-play"
                  onClick={handleTogglePlay}
                  className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-white" />}
                </button>
                <button
                  id="player-btn-mute"
                  onClick={() => {
                    if (videoRef.current) {
                      videoRef.current.muted = !isMuted;
                      setIsMuted(!isMuted);
                    }
                  }}
                  className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                >
                  {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <span className="font-mono text-zinc-300">
                  {formatSeconds(currentTime)} / {formatSeconds(duration)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="player-btn-fs"
                  onClick={() => {
                    videoRef.current?.requestFullscreen?.();
                  }}
                  className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <Maximize className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="primary">{anime.rating}</Badge>
                <span className="text-xs text-zinc-400">
                  {anime.season} {anime.year} • {anime.studio}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{anime.title}</h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="btn-bookmark-anime"
                onClick={handleToggleBookmark}
                className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                  isBookmarked
                    ? 'bg-indigo-950/60 border-indigo-700/60 text-indigo-300'
                    : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-200'
                }`}
              >
                {isBookmarked ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-indigo-400" />
                    <span>In Watchlist</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>Add to Watchlist</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="text-sm text-zinc-300 leading-relaxed">{anime.description}</p>

          <div className="flex flex-wrap gap-2">
            {anime.genres.map((g) => (
              <span
                key={g}
                className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-300"
              >
                {g}
              </span>
            ))}
          </div>

          {/* Episode List Selection */}
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="font-semibold text-white text-sm">Episodes ({anime.episodes?.length || 1})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {anime.episodes?.map((ep) => {
                const isSelected = selectedEpisode?.id === ep.id;
                return (
                  <button
                    key={ep.id}
                    id={`btn-ep-${ep.episode_number}`}
                    onClick={() => {
                      setSelectedEpisode(ep);
                      setIsPlaying(false);
                    }}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-indigo-600/15 border-indigo-500 text-white'
                        : 'bg-zinc-950 border-zinc-800 hover:bg-zinc-900 text-zinc-300'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center font-bold text-xs text-indigo-400 shrink-0">
                      {ep.episode_number}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-semibold truncate">{ep.title}</h4>
                      <span className="text-[10px] text-zinc-500 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        {Math.floor(ep.duration_seconds / 60)} min
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comments */}
          <CommentSection targetType="anime" targetId={anime.id} targetTitle={anime.title} />
        </div>

        {/* Sidebar details */}
        <div className="space-y-6">
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-4 text-xs">
            <h3 className="font-semibold text-white text-sm pb-2 border-b border-zinc-800">
              License Information
            </h3>
            <div className="flex justify-between">
              <span className="text-zinc-400">License Holder</span>
              <span className="font-medium text-white">{anime.license_holder}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Animation Studio</span>
              <span className="font-medium text-white">{anime.studio}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Broadcast Season</span>
              <span className="font-medium text-white">{anime.season} {anime.year}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Compliance</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Legal Stream
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
