// src/services/profileService.ts
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { UserProfile } from '../types/user';
import { SAMPLE_PROFILES } from '../lib/constants';
import { getStoredItem, setStoredItem } from '../lib/utils';

const PROFILES_STORAGE_KEY = 'mangaverse_mock_profiles';
const FOLLOWS_STORAGE_KEY = 'mangaverse_follows';

interface FollowRecord {
  id: string;
  user_id: string;
  target_type: 'creator' | 'manga';
  target_id: string;
  created_at: string;
}

export async function getProfileByUsername(username: string): Promise<UserProfile | null> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', username)
      .single();
    if (error) return null;
    return data as UserProfile;
  }

  const profiles = getStoredItem<UserProfile[]>(PROFILES_STORAGE_KEY, SAMPLE_PROFILES);
  return profiles.find((p) => p.username === username) || null;
}

export async function getCreators(): Promise<UserProfile[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .in('role', ['creator', 'admin']);
    if (error) return [];
    return (data as any) || [];
  }

  const profiles = getStoredItem<UserProfile[]>(PROFILES_STORAGE_KEY, SAMPLE_PROFILES);
  return profiles.filter((p) => p.role === 'creator' || p.role === 'admin');
}

export async function updateProfile(userId: string, updates: Partial<UserProfile>): Promise<boolean> {
  if (isSupabaseConfigured) {
    const { error } = await supabase
      .from('profiles')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);
    if (error) throw error;
    return true;
  }

  const profiles = getStoredItem<UserProfile[]>(PROFILES_STORAGE_KEY, SAMPLE_PROFILES);
  const index = profiles.findIndex((p) => p.id === userId);
  if (index >= 0) {
    profiles[index] = { ...profiles[index], ...updates, updated_at: new Date().toISOString() };
    setStoredItem(PROFILES_STORAGE_KEY, profiles);
    return true;
  }
  return false;
}

export async function toggleFollow(userId: string, targetType: 'creator' | 'manga', targetId: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    const { data: existing } = await supabase
      .from('follows')
      .select('*')
      .eq('user_id', userId)
      .eq('target_type', targetType)
      .eq('target_id', targetId)
      .single();

    if (existing) {
      await supabase.from('follows').delete().eq('id', existing.id);
      return false; // unfollowed
    } else {
      await supabase.from('follows').insert({
        user_id: userId,
        target_type: targetType,
        target_id: targetId,
      });
      return true; // followed
    }
  }

  const follows = getStoredItem<FollowRecord[]>(FOLLOWS_STORAGE_KEY, []);
  const index = follows.findIndex(f => f.user_id === userId && f.target_type === targetType && f.target_id === targetId);

  if (index >= 0) {
    follows.splice(index, 1);
    setStoredItem(FOLLOWS_STORAGE_KEY, follows);
    return false;
  } else {
    follows.push({
      id: `fl-${Date.now()}`,
      user_id: userId,
      target_type: targetType,
      target_id: targetId,
      created_at: new Date().toISOString(),
    });
    setStoredItem(FOLLOWS_STORAGE_KEY, follows);
    return true;
  }
}

export async function checkIsFollowing(userId: string, targetType: 'creator' | 'manga', targetId: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    const { data } = await supabase
      .from('follows')
      .select('id')
      .eq('user_id', userId)
      .eq('target_type', targetType)
      .eq('target_id', targetId)
      .single();
    return Boolean(data);
  }

  const follows = getStoredItem<FollowRecord[]>(FOLLOWS_STORAGE_KEY, []);
  return follows.some(f => f.user_id === userId && f.target_type === targetType && f.target_id === targetId);
}

export async function getUserFollowedCreators(userId: string): Promise<UserProfile[]> {
  const creators = await getCreators();
  const follows = getStoredItem<FollowRecord[]>(FOLLOWS_STORAGE_KEY, []);
  const followedIds = follows.filter(f => f.user_id === userId && f.target_type === 'creator').map(f => f.target_id);
  return creators.filter(c => followedIds.includes(c.id));
}
