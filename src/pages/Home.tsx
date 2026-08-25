// src/pages/Home.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Sparkles,
  Flame,
  Clock,
  Tv,
  BookOpen,
  ArrowRight,
  Play,
  Star,
  PlusCircle,
  Users,
  Compass,
} from 'lucide-react';
import { Manga } from '../types/manga';
import { Book } from '../types/books';
import { Anime } from '../types/anime';
import { UserProfile } from '../types/user';
import { getMangaList } from '../services/mangaService';
import { getBooksList } from '../services/bookService';
import { getAnimeList } from '../services/animeService';
import { getCreators } from '../services/profileService';
import { MANGA_GENRES } from '../lib/constants';
import { MangaCard } from '../components/manga/MangaCard';
import { BookCard } from '../components/books/BookCard';
import { AnimeCard } from '../components/anime/AnimeCard';
import { CreatorCard } from '../components/creator/CreatorCard';
import { Badge } from '../components/ui/Badge';
import { LoadingState } from '../components/ui/LoadingState';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

export const Home: React.FC = () => {
  const [featuredManga, setFeaturedManga] = useState<Manga[]>([]);
  const [latestManga, setLatestManga] = useState<Manga[]>([]);
  const [popularAnime, setPopularAnime] = useState<Anime[]>([]);
  const [trendingBooks, setTrendingBooks] = useState<Book[]>([]);
  const [featuredCreators, setFeaturedCreators] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [mangaRes, books, anime, creators] = await Promise.all([
          getMangaList({ pageSize: 12 }),
          getBooksList(),
          getAnimeList(),
          getCreators(),
        ]);

        const allManga = mangaRes.manga;
        setFeaturedManga(allManga.slice(0, 4));
        setLatestManga(allManga);
        setTrendingBooks(books.slice(0, 4));
        setPopularAnime(anime.slice(0, 4));
        setFeaturedCreators(creators.slice(0, 4));
      } catch (err) {
        console.error('Failed to load home page data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  const heroSpotlight = featuredManga[0];

  if (loading && !heroSpotlight) {
    return <LoadingState message="Loading MangaVerse universe..." className="min-h-[80vh]" />;
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-12 pb-16"
    >
      {/* 1. Hero Spotlight Banner */}
      {heroSpotlight && (
        <motion.section
          variants={itemVariants}
          className="relative w-full min-h-[480px] md:min-h-[540px] flex items-end overflow-hidden border-b border-white/5 bg-[#050505]"
        >
          {/* Background art with dark gradient vignette */}
          <div className="absolute inset-0 z-0">
            <motion.img
              initial={{ scale: 1.1, opacity: 0.2 }}
              animate={{ scale: 1.05, opacity: 0.35 }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              src={heroSpotlight.banner_url || heroSpotlight.cover_url}
              alt={heroSpotlight.title}
              className="w-full h-full object-cover object-top filter blur-[1px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/75 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/60 to-transparent" />
          </div>

          {/* Hero Content */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary" size="md">
                  <Sparkles className="w-3.5 h-3.5 mr-1" />
                  FEATURED MANGA
                </Badge>
                <div className="flex items-center gap-1 bg-black/70 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-bold text-amber-400 border border-white/10">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{heroSpotlight.rating_average.toFixed(1)}</span>
                </div>
                <span className="text-xs text-gray-400">
                  By {heroSpotlight.creator?.display_name || 'Creator'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
                {heroSpotlight.title}
              </h1>

              <p className="text-sm md:text-base text-gray-300 line-clamp-3 leading-relaxed max-w-xl">
                {heroSpotlight.description}
              </p>

              {/* Genre chips */}
              <div className="flex flex-wrap gap-2 pt-1">
                {heroSpotlight.genres?.map((g) => (
                  <span
                    key={g.id}
                    className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-gray-300 font-medium"
                  >
                    {g.name}
                  </span>
                ))}
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  id="btn-hero-read-first"
                  to={`/manga/${heroSpotlight.slug}`}
                  className="px-6 py-3 bg-[#FF4D00] hover:bg-[#FF6A00] text-white font-bold rounded-full text-sm shadow-xl shadow-[#FF4D00]/25 flex items-center gap-2 transition-all transform hover:-translate-y-0.5 hover:scale-105 active:scale-95"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Start Reading</span>
                </Link>

                <Link
                  id="btn-hero-view-details"
                  to={`/manga/${heroSpotlight.slug}`}
                  className="px-5 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold rounded-full text-sm transition-all hover:scale-105 active:scale-95"
                >
                  View Details & Chapters
                </Link>
              </div>
            </div>

            {/* Quick mini-preview cards on the side */}
            <div className="hidden lg:flex flex-col gap-3 w-80 shrink-0 bg-[#121214]/80 backdrop-blur-md border border-white/5 p-4 rounded-2xl">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#FF4D00]" />
                Trending Releases
              </h4>
              <div className="space-y-2.5">
                {featuredManga.slice(1, 4).map((item) => (
                  <Link
                    key={item.id}
                    to={`/manga/${item.slug}`}
                    className="flex items-center gap-3 p-2 hover:bg-white/5 rounded-xl transition-colors group"
                  >
                    <img
                      src={item.cover_url || '/placeholder.svg'}
                      alt={item.title}
                      className="w-12 h-16 object-cover rounded-lg bg-[#050505] shrink-0 group-hover:scale-105 transition-transform"
                    />
                    <div className="min-w-0">
                      <h5 className="text-xs font-bold text-white group-hover:text-[#FF4D00] transition-colors truncate">
                        {item.title}
                      </h5>
                      <p className="text-[11px] text-gray-400 truncate mt-0.5">
                        {item.genres?.[0]?.name || 'Manga'} • {item.chapters_count || 0} Ch.
                      </p>
                      <div className="flex items-center gap-1 text-[11px] text-amber-400 mt-1">
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span>{item.rating_average.toFixed(1)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {/* 2. Fast Genre Discovery Ribbon */}
      <motion.section variants={itemVariants} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <Link
            to="/manga"
            className="px-4 py-2 bg-[#FF4D00] text-white rounded-full text-xs font-bold whitespace-nowrap shadow-md shadow-[#FF4D00]/25 transition-transform hover:scale-105 active:scale-95"
          >
            All Genres
          </Link>
          {MANGA_GENRES.map((genre) => (
            <Link
              key={genre.slug}
              to={`/manga?genre=${genre.slug}`}
              className="px-4 py-2 bg-[#121214] hover:bg-[#1A1A1D] border border-white/5 hover:border-white/20 text-gray-300 hover:text-white rounded-full text-xs font-medium whitespace-nowrap transition-all hover:scale-105 active:scale-95"
            >
              {genre.name}
            </Link>
          ))}
        </div>
      </motion.section>

      {/* 3. Trending Manga & Webtoons */}
      <motion.section variants={itemVariants} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FF4D00]/10 text-[#FF4D00] flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Trending Manga & Webtoons</h2>
              <p className="text-xs text-gray-400">Most popular reads across the community this week</p>
            </div>
          </div>

          <Link
            to="/manga?sort=popular"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#FF4D00] hover:text-[#FF6A00] transition-colors"
          >
            <span>Explore All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
          {latestManga.slice(0, 6).map((manga) => (
            <MangaCard key={manga.id} manga={manga} />
          ))}
        </div>
      </motion.section>

      {/* 4. Creator Publishing CTA Promo Banner */}
      <motion.section variants={itemVariants} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#FF4D00]/20 via-[#121214] to-[#121214] border border-white/10 p-8 md:p-12">
          <div className="max-w-xl space-y-4 relative z-10">
            <Badge variant="primary" size="md">
              CREATOR COMMUNITY
            </Badge>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Publish your stories, reach global readers & keep full ownership.
            </h2>
            <p className="text-sm text-gray-300 leading-relaxed">
              Upload multi-page manga, webtoons, light novels, and serialized chapters with direct reader subscriptions, comments, and analytics.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/creator/manga/new"
                className="px-5 py-2.5 bg-[#FF4D00] hover:bg-[#FF6A00] text-white text-xs font-bold rounded-full shadow-lg shadow-[#FF4D00]/25 transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Start Publishing Now</span>
              </Link>
              <Link
                to="/creators"
                className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-full border border-white/10 transition-all hover:scale-105 active:scale-95"
              >
                Meet Other Creators
              </Link>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 5. Legal Anime Streaming */}
      <motion.section variants={itemVariants} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FF4D00]/10 text-[#FF4D00] flex items-center justify-center">
              <Tv className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Authorized Anime Streams</h2>
              <p className="text-xs text-gray-400">100% legal licensed episodes and trailers</p>
            </div>
          </div>

          <Link
            to="/anime"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#FF4D00] hover:text-[#FF6A00] transition-colors"
          >
            <span>Browse Anime</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {popularAnime.map((anime) => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
      </motion.section>

      {/* 6. Original Stories & Books */}
      <motion.section variants={itemVariants} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FF4D00]/10 text-[#FF4D00] flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Original Books & Web Novels</h2>
              <p className="text-xs text-gray-400">Dive into serialized stories, light novels, and lore</p>
            </div>
          </div>

          <Link
            to="/books"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#FF4D00] hover:text-[#FF6A00] transition-colors"
          >
            <span>View All Books</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {trendingBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </motion.section>

      {/* 7. Featured Creators Spotlight */}
      <motion.section variants={itemVariants} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FF4D00]/10 text-[#FF4D00] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Featured Artists & Creators</h2>
              <p className="text-xs text-gray-400">Follow talented storytellers shaping the MangaVerse</p>
            </div>
          </div>

          <Link
            to="/creators"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#FF4D00] hover:text-[#FF6A00] transition-colors"
          >
            <span>All Creators</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {featuredCreators.map((creator) => (
            <CreatorCard key={creator.id} creator={creator} />
          ))}
        </div>
      </motion.section>
    </motion.div>
  );
};

