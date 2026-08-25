// src/components/layout/Footer.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-[#0A0A0A] border-t border-white/5 pt-12 pb-24 md:pb-12 text-gray-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand & Manifesto */}
          <div className="md:col-span-1 space-y-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-[#FF4D00] flex items-center justify-center text-white shadow-lg shadow-[#FF4D00]/25">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-white font-display">
                Manga<span className="text-[#FF4D00]">Verse</span>
              </span>
            </Link>
            <p className="text-xs text-gray-400 leading-relaxed">
              The next-generation open storytelling ecosystem for creators, webtoon artists, authors, and anime enthusiasts worldwide.
            </p>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <ShieldCheck className="w-4 h-4 text-[#FF4D00]" />
              <span>100% Authorized & Creator-Owned</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Discover</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/manga" className="hover:text-[#FF4D00] transition-colors">
                  Manga & Webtoons
                </Link>
              </li>
              <li>
                <Link to="/anime" className="hover:text-[#FF4D00] transition-colors">
                  Official Anime Streams
                </Link>
              </li>
              <li>
                <Link to="/books" className="hover:text-[#FF4D00] transition-colors">
                  Original Stories & Books
                </Link>
              </li>
              <li>
                <Link to="/creators" className="hover:text-[#FF4D00] transition-colors">
                  Featured Creators
                </Link>
              </li>
            </ul>
          </div>

          {/* For Creators */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Creators</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/creator/manga/new" className="hover:text-[#FF4D00] transition-colors">
                  Publish Manga
                </Link>
              </li>
              <li>
                <Link to="/creator" className="hover:text-[#FF4D00] transition-colors">
                  Creator Dashboard
                </Link>
              </li>
              <li>
                <Link to="/creator" className="hover:text-[#FF4D00] transition-colors">
                  Publishing Guidelines
                </Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-[#FF4D00] transition-colors">
                  Monetization & Rights
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Platform Info */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Platform & Safety</h4>
            <p className="text-xs text-gray-400 leading-relaxed mb-3">
              MangaVerse adheres strictly to copyright compliance. All streaming media and published content are provided through licensed partnerships and direct creator uploads.
            </p>
            <p className="text-[11px] text-gray-500">
              Built with React, TypeScript & Supabase PostgreSQL architecture.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} MangaVerse. All rights reserved.</p>
          <div className="flex items-center gap-1 text-gray-500">
            Crafted for creators & readers everywhere
          </div>
        </div>
      </div>
    </footer>
  );
};
