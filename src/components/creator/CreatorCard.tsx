// src/components/creator/CreatorCard.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { UserCheck, UserPlus, Users } from 'lucide-react';
import { UserProfile } from '../../types/user';
import { formatNumber } from '../../lib/utils';
import { toggleFollow } from '../../services/profileService';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../ui/ToastContext';

interface CreatorCardProps {
  creator: UserProfile;
}

export const CreatorCard: React.FC<CreatorCardProps> = ({ creator }) => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const [following, setFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(creator.followers_count || 0);

  const handleFollow = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      error('Please sign in to follow creators.');
      return;
    }
    const isNowFollowing = await toggleFollow(user.id, 'creator', creator.id);
    setFollowing(isNowFollowing);
    setFollowersCount((prev) => (isNowFollowing ? prev + 1 : prev - 1));
    success(isNowFollowing ? `Now following @${creator.username}` : `Unfollowed @${creator.username}`);
  };

  return (
    <motion.div
      whileHover={{ y: -6, transition: { duration: 0.25, ease: 'easeOut' } }}
      id={`creator-card-${creator.username}`}
      className="group bg-[#121214] hover:bg-[#1A1A1D] border border-white/5 hover:border-[#FF4D00]/30 rounded-2xl overflow-hidden transition-colors duration-300 p-5 flex flex-col items-center text-center hover:shadow-2xl hover:shadow-black/70"
    >
      {/* Avatar & Badges */}
      <Link to={`/profile/${creator.username}`} className="relative mb-3 block">
        <motion.img
          whileHover={{ scale: 1.08 }}
          src={creator.avatar_url || 'https://api.dicebear.com/7.x/bottts/svg?seed=user'}
          alt={creator.display_name}
          className="w-20 h-20 rounded-full object-cover border-2 border-[#FF4D00]/50 group-hover:border-[#FF4D00] transition-colors shadow-md"
        />
      </Link>

      <Link to={`/profile/${creator.username}`} className="hover:underline">
        <h3 className="font-bold text-white text-base leading-snug group-hover:text-[#FF4D00] transition-colors">{creator.display_name}</h3>
        <p className="text-xs text-gray-400">@{creator.username}</p>
      </Link>

      <p className="text-xs text-gray-400 mt-2.5 line-clamp-2 leading-relaxed max-w-xs">
        {creator.bio || 'Manga artist & storytelling enthusiast creating stories on MangaVerse.'}
      </p>

      <div className="flex items-center gap-1 text-xs text-gray-400 my-4">
        <Users className="w-3.5 h-3.5 text-[#FF4D00]" />
        <span className="font-semibold text-white">{formatNumber(followersCount)}</span> followers
      </div>

      <motion.button
        whileTap={{ scale: 0.95 }}
        id={`btn-follow-${creator.username}`}
        onClick={handleFollow}
        className={`w-full py-2 px-4 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
          following
            ? 'bg-white/10 text-gray-200 hover:bg-white/20 border border-white/10'
            : 'bg-[#FF4D00] hover:bg-[#FF6A00] text-white shadow-lg shadow-[#FF4D00]/25'
        }`}
      >
        {following ? (
          <>
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
            Following
          </>
        ) : (
          <>
            <UserPlus className="w-3.5 h-3.5" />
            Follow
          </>
        )}
      </motion.button>
    </motion.div>
  );
};

