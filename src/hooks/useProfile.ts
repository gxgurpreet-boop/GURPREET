// src/hooks/useProfile.ts
import { useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../types/user';
import { getProfileByUsername, toggleFollow, checkIsFollowing } from '../services/profileService';
import { useAuth } from './useAuth';

export function useProfile(username?: string) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);

  const fetchProfile = useCallback(async () => {
    if (!username) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getProfileByUsername(username);
      setProfile(data);
      if (user && data) {
        const following = await checkIsFollowing(user.id, 'creator', data.id);
        setIsFollowing(following);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [username, user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleToggleFollow = async () => {
    if (!user || !profile) return false;
    const nowFollowing = await toggleFollow(user.id, 'creator', profile.id);
    setIsFollowing(nowFollowing);
    setProfile(prev => prev ? {
      ...prev,
      followers_count: (prev.followers_count || 0) + (nowFollowing ? 1 : -1)
    } : null);
    return nowFollowing;
  };

  return {
    profile,
    loading,
    error,
    isFollowing,
    toggleFollow: handleToggleFollow,
    refetch: fetchProfile,
  };
}
