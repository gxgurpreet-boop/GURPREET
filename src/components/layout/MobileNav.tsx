// src/components/layout/MobileNav.tsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, PlusCircle, Bookmark, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const MobileNav: React.FC = () => {
  const { isAuthenticated, profile, isCreator } = useAuth();

  const navItems = [
    { label: 'Home', to: '/', icon: Home },
    { label: 'Explore', to: '/manga', icon: Compass },
    {
      label: 'Create',
      to: isCreator ? '/creator/manga/new' : '/register',
      icon: PlusCircle,
      highlight: true,
    },
    { label: 'Library', to: '/library', icon: Bookmark },
    {
      label: 'Profile',
      to: isAuthenticated && profile ? `/profile/${profile.username}` : '/login',
      icon: User,
    },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-lg border-t border-white/5 px-2 py-1.5 flex items-center justify-around safe-area-pb">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.label}
            id={`mobile-nav-${item.label.toLowerCase()}`}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
                item.highlight
                  ? 'text-[#FF4D00] font-bold'
                  : isActive
                  ? 'text-[#FF4D00] font-semibold'
                  : 'text-gray-400 hover:text-gray-200'
              }`
            }
          >
            <Icon className={`w-5 h-5 ${item.highlight ? 'stroke-[2.5]' : 'stroke-2'}`} />
            <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
          </NavLink>
        );
      })}
    </div>
  );
};
