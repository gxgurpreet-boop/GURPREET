// src/components/layout/Sidebar.tsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  BarChart2,
  MessageSquare,
  Settings,
  Shield,
  Users,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface SidebarProps {
  type: 'creator' | 'admin';
}

export const Sidebar: React.FC<SidebarProps> = ({ type }) => {
  const { profile } = useAuth();

  const creatorLinks = [
    { name: 'Dashboard', path: '/creator', icon: LayoutDashboard },
    { name: 'My Manga', path: '/creator/manga', icon: BookOpen },
    { name: 'New Manga', path: '/creator/manga/new', icon: PlusCircle },
    { name: 'Analytics', path: '/creator/analytics', icon: BarChart2 },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const adminLinks = [
    { name: 'Overview', path: '/admin', icon: Shield },
    { name: 'User Management', path: '/admin/users', icon: Users },
    { name: 'Content Audit', path: '/admin/content', icon: FileText },
    { name: 'Reports & Flags', path: '/admin/reports', icon: AlertTriangle },
    { name: 'Platform Settings', path: '/settings', icon: Settings },
  ];

  const links = type === 'creator' ? creatorLinks : adminLinks;

  return (
    <aside className="w-64 bg-zinc-950 border-r border-zinc-800/80 shrink-0 min-h-[calc(100vh-4rem)] p-4">
      <div className="mb-6 px-3">
        <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          {type === 'creator' ? 'Creator Studio' : 'Admin Control Panel'}
        </h2>
        {profile && (
          <p className="text-xs text-zinc-300 mt-1 truncate">
            Signed in as <span className="font-medium text-white">{profile.display_name}</span>
          </p>
        )}
      </div>

      <nav className="space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              id={`sidebar-link-${link.name.toLowerCase().replace(/\s+/g, '-')}`}
              to={link.path}
              end={link.path === '/creator' || link.path === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600/15 text-indigo-400 font-semibold border border-indigo-500/20'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{link.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};
