// src/App.tsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/ui/ToastContext';
import { AppLayout } from './components/layout/AppLayout';

// Pages
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { MangaDiscovery } from './pages/MangaDiscovery';
import { MangaDetails } from './pages/MangaDetails';
import { Reader } from './pages/Reader';
import { AnimeList } from './pages/AnimeList';
import { AnimeDetails } from './pages/AnimeDetails';
import { BooksList } from './pages/BooksList';
import { BookDetails } from './pages/BookDetails';
import { BookReader } from './pages/BookReader';
import { Library } from './pages/Library';
import { CreatorDashboard } from './pages/CreatorDashboard';
import { CreateManga } from './pages/CreateManga';
import { UploadChapter } from './pages/UploadChapter';
import { CreatorAnalytics } from './pages/CreatorAnalytics';
import { UserProfilePage } from './pages/UserProfile';
import { Settings } from './pages/Settings';
import { AdminDashboard } from './pages/AdminDashboard';
import { SearchPage } from './pages/SearchPage';
import { NotFound } from './pages/NotFound';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Distraction-free Manga & Book Readers (Full viewport without main layout) */}
            <Route path="/read/:mangaSlug/:chapterSlug" element={<Reader />} />
            <Route path="/books/:bookSlug/read/:chapterSlug" element={<BookReader />} />

            {/* Main Application Layout Routes */}
            <Route path="/" element={<AppLayout />}>
              <Route index element={<Home />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route path="forgot-password" element={<ForgotPassword />} />

              {/* Manga */}
              <Route path="manga" element={<MangaDiscovery />} />
              <Route path="manga/:slug" element={<MangaDetails />} />

              {/* Anime (Official Legal Streams) */}
              <Route path="anime" element={<AnimeList />} />
              <Route path="anime/:slug" element={<AnimeDetails />} />

              {/* Original Books & Novels */}
              <Route path="books" element={<BooksList />} />
              <Route path="books/:slug" element={<BookDetails />} />

              {/* Library & Bookmarks */}
              <Route path="library" element={<Library />} />

              {/* Creator Studio & Publishing */}
              <Route path="creator" element={<CreatorDashboard />} />
              <Route path="creator/manga/new" element={<CreateManga />} />
              <Route path="creator/manga/:mangaId/chapters/new" element={<UploadChapter />} />
              <Route path="creator/analytics" element={<CreatorAnalytics />} />

              {/* Profiles & Community */}
              <Route path="profile/:username" element={<UserProfilePage />} />
              <Route path="settings" element={<Settings />} />

              {/* Admin Moderation */}
              <Route path="admin" element={<AdminDashboard />} />

              {/* Search */}
              <Route path="search" element={<SearchPage />} />

              {/* Fallback 404 */}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
