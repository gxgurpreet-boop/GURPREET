// src/pages/NotFound.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Compass, Home } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <div className="w-16 h-16 rounded-2xl bg-indigo-600/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-6 shadow-xl">
        <Compass className="w-8 h-8" />
      </div>
      <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">404</h1>
      <h2 className="text-xl font-bold text-zinc-200 mt-2">Chapter Not Found in Archives</h2>
      <p className="text-xs sm:text-sm text-zinc-400 max-w-md mt-2 mb-8">
        The page or manga realm you're looking for doesn't exist, was renamed, or has been moved to another dimension.
      </p>
      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md flex items-center gap-1.5 transition-colors"
        >
          <Home className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
        <Link
          to="/manga"
          className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-xl border border-zinc-700 transition-colors"
        >
          Browse Manga
        </Link>
      </div>
    </div>
  );
};
