// src/components/layout/Navbar.tsx
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Search,
  PlusCircle,
  Bell,
  User,
  LogOut,
  Settings,
  LayoutDashboard,
  Shield,
  Bookmark,
  Compass,
  CheckCheck,
  Tv,
  Library as LibraryIcon,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import { formatRelativeTime } from '../../lib/utils';
import { Badge } from '../ui/Badge';

export const Navbar: React.FC = () => {
  const { user, profile, isAuthenticated, isCreator, isAdmin, logout, switchRole } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifMenu(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Manga', path: '/manga' },
    { name: 'Anime', path: '/anime' },
    { name: 'Books', path: '/books' },
    { name: 'Creators', path: '/creators' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0A0A0A]/90 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-8">
          <Link id="nav-brand-logo" to="/" className="flex items-center gap-2.5 group">
            <motion.div
              whileHover={{ scale: 1.08, rotate: 3 }}
              whileTap={{ scale: 0.95 }}
              className="w-8 h-8 rounded-lg bg-[#FF4D00] flex items-center justify-center text-white font-bold shadow-lg shadow-[#FF4D00]/25"
            >
              <BookOpen className="w-4 h-4" />
            </motion.div>
            <span className="text-xl font-bold tracking-tight text-white font-display">
              Manga<span className="text-[#FF4D00]">Verse</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  id={`nav-link-${link.name.toLowerCase()}`}
                  to={link.path}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-colors ${
                    active ? 'text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className="absolute inset-0 bg-white/10 border border-white/10 rounded-full -z-10 shadow-sm"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Global Search Bar */}
        <div className="hidden sm:flex items-center flex-1 max-w-xs lg:max-w-sm">
          <form onSubmit={handleSearchSubmit} className="w-full relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="nav-search-input"
              type="text"
              placeholder="Search manga, anime, creators..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-[#1A1A1B] border border-white/10 rounded-full text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FF4D00] focus:ring-1 focus:ring-[#FF4D00]/40 transition-all"
            />
          </form>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          {/* Quick Role Badge Switcher for easy testing */}
          {isAuthenticated && profile && (
            <div className="hidden lg:flex items-center gap-1 bg-[#121214] border border-white/5 rounded-full p-1 text-xs">
              <span className="text-gray-500 px-2 font-medium text-[10px] uppercase tracking-wider">Role:</span>
              <button
                id="role-switch-reader"
                onClick={() => switchRole('reader')}
                className={`px-2.5 py-0.5 rounded-full text-xs transition-all ${profile.role === 'reader' ? 'bg-white/10 text-white font-bold border border-white/10' : 'text-gray-400 hover:text-white'}`}
              >
                Reader
              </button>
              <button
                id="role-switch-creator"
                onClick={() => switchRole('creator')}
                className={`px-2.5 py-0.5 rounded-full text-xs transition-all ${profile.role === 'creator' ? 'bg-[#FF4D00] text-white font-bold shadow-sm shadow-[#FF4D00]/30' : 'text-gray-400 hover:text-white'}`}
              >
                Creator
              </button>
              <button
                id="role-switch-admin"
                onClick={() => switchRole('admin')}
                className={`px-2.5 py-0.5 rounded-full text-xs transition-all ${profile.role === 'admin' ? 'bg-purple-600 text-white font-bold' : 'text-gray-400 hover:text-white'}`}
              >
                Admin
              </button>
            </div>
          )}

          {/* Create CTA */}
          <Link
            id="nav-btn-create"
            to={isCreator ? '/creator/manga/new' : '/register'}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#FF4D00] hover:bg-[#FF6A00] text-white text-xs font-bold rounded-full shadow-lg shadow-[#FF4D00]/25 transition-all hover:scale-105 active:scale-95"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Create</span>
          </Link>

          {/* Notifications Dropdown */}
          {isAuthenticated && (
            <div className="relative" ref={notifRef}>
              <motion.button
                whileTap={{ scale: 0.9 }}
                id="nav-btn-notifications"
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="relative p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-[#FF4D00] rounded-full ring-2 ring-[#0A0A0A] animate-pulse" />
                )}
              </motion.button>

              <AnimatePresence>
                {showNotifMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#121214] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="flex items-center justify-between p-4 border-b border-white/5 bg-[#121214]">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-white text-sm">Notifications</h4>
                        {unreadCount > 0 && <Badge variant="primary">{unreadCount} new</Badge>}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          id="btn-mark-all-read"
                          onClick={markAllRead}
                          className="text-xs text-[#FF4D00] hover:underline flex items-center gap-1 font-semibold"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-xs text-gray-500">
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            onClick={() => {
                              markAsRead(notif.id);
                              if (notif.link) {
                                setShowNotifMenu(false);
                                navigate(notif.link);
                              }
                            }}
                            className={`p-3.5 hover:bg-white/5 cursor-pointer transition-colors ${
                              !notif.read ? 'bg-[#FF4D00]/10' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h5 className="text-xs font-semibold text-white">{notif.title}</h5>
                              <span className="text-[10px] text-gray-500 shrink-0">
                                {formatRelativeTime(notif.created_at)}
                              </span>
                            </div>
                            <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                              {notif.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* User Profile / Auth Button */}
          {isAuthenticated && profile ? (
            <div className="relative" ref={profileRef}>
              <motion.button
                whileTap={{ scale: 0.95 }}
                id="nav-btn-profile"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 p-1 pl-2.5 hover:bg-white/5 rounded-full border border-white/10 transition-colors"
              >
                <span className="hidden sm:inline text-xs font-semibold text-gray-200">
                  {profile.display_name}
                </span>
                <img
                  src={profile.avatar_url || 'https://api.dicebear.com/7.x/bottts/svg?seed=user'}
                  alt={profile.username}
                  className="w-7 h-7 rounded-full object-cover bg-zinc-800 border border-white/20"
                />
              </motion.button>

              <AnimatePresence>
                {showProfileMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 bg-[#121214] border border-white/10 rounded-2xl shadow-2xl p-2 z-50"
                  >
                    <div className="px-3 py-2.5 border-b border-white/5">
                      <p className="text-sm font-bold text-white truncate">{profile.display_name}</p>
                      <p className="text-xs text-gray-400 truncate">@{profile.username}</p>
                      <div className="mt-1.5">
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
                    </div>

                    <div className="py-1">
                      <Link
                        id="menu-item-profile"
                        to={`/profile/${profile.username}`}
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                      >
                        <User className="w-4 h-4 text-gray-400" />
                        View Profile
                      </Link>

                      <Link
                        id="menu-item-library"
                        to="/library"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                      >
                        <LibraryIcon className="w-4 h-4 text-gray-400" />
                        My Library
                      </Link>

                      {isCreator && (
                        <Link
                          id="menu-item-creator-dash"
                          to="/creator"
                          onClick={() => setShowProfileMenu(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[#FF4D00] hover:bg-[#FF4D00]/10 rounded-xl transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#FF4D00]" />
                          Creator Studio
                        </Link>
                      )}

                      {isAdmin && (
                        <Link
                          id="menu-item-admin-dash"
                          to="/admin"
                          onClick={() => setShowProfileMenu(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-purple-400 hover:bg-purple-950/40 rounded-xl transition-colors"
                        >
                          <Shield className="w-4 h-4 text-purple-400" />
                          Admin Dashboard
                        </Link>
                      )}

                      <Link
                        id="menu-item-settings"
                        to="/settings"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                      >
                        <Settings className="w-4 h-4 text-gray-400" />
                        Settings
                      </Link>
                    </div>

                    <div className="pt-1 border-t border-white/5">
                      <button
                        id="menu-item-logout"
                        onClick={() => {
                          setShowProfileMenu(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 rounded-xl transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                id="nav-btn-login"
                to="/login"
                className="px-4 py-1.5 text-xs font-semibold text-gray-300 hover:text-white transition-colors"
              >
                Log In
              </Link>
              <Link
                id="nav-btn-register"
                to="/register"
                className="px-4 py-1.5 text-xs font-bold text-white bg-[#FF4D00] hover:bg-[#FF6A00] rounded-full shadow-lg shadow-[#FF4D00]/25 transition-all hover:scale-105 active:scale-95"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

