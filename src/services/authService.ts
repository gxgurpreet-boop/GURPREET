// src/services/authService.ts
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { UserProfile } from '../types/user';
import { RegisterInput, LoginInput } from '../lib/validations';
import { getStoredItem, setStoredItem } from '../lib/utils';
import { SAMPLE_PROFILES } from '../lib/constants';

const MOCK_USER_STORAGE_KEY = 'mangaverse_mock_user';
const MOCK_PROFILES_STORAGE_KEY = 'mangaverse_mock_profiles';

export async function getCurrentUser() {
  if (isSupabaseConfigured) {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return null;
    return user;
  }
  return getStoredItem<{ id: string; email: string } | null>(MOCK_USER_STORAGE_KEY, {
    id: SAMPLE_PROFILES[0].id,
    email: 'kenji@mangaverse.app',
  });
}

export async function getCurrentProfile(userId: string): Promise<UserProfile | null> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) return null;
    return data as UserProfile;
  }
  const profiles = getStoredItem<UserProfile[]>(MOCK_PROFILES_STORAGE_KEY, SAMPLE_PROFILES);
  return profiles.find((p) => p.id === userId) || SAMPLE_PROFILES[0];
}

export async function registerUser(input: RegisterInput) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: {
          username: input.username,
          display_name: input.display_name,
          role: input.role,
        },
      },
    });
    if (error) throw error;
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        username: input.username,
        display_name: input.display_name,
        role: input.role,
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${input.username}`,
        bio: '',
        banner_url: '',
      });
    }
    return data;
  }

  // Local fallback
  const newId = `usr-${Date.now()}`;
  const newProfile: UserProfile = {
    id: newId,
    username: input.username,
    display_name: input.display_name,
    bio: 'Story enthusiast and avid creator on MangaVerse.',
    avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${input.username}`,
    banner_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
    role: input.role,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    followers_count: 0,
    following_count: 0,
  };

  const currentProfiles = getStoredItem<UserProfile[]>(MOCK_PROFILES_STORAGE_KEY, SAMPLE_PROFILES);
  setStoredItem(MOCK_PROFILES_STORAGE_KEY, [newProfile, ...currentProfiles]);
  setStoredItem(MOCK_USER_STORAGE_KEY, { id: newId, email: input.email });

  return { user: { id: newId, email: input.email }, profile: newProfile };
}

export async function loginUser(input: LoginInput) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });
    if (error) throw error;
    return data;
  }

  // Demo fallback: Find matching or pick first creator
  const currentProfiles = getStoredItem<UserProfile[]>(MOCK_PROFILES_STORAGE_KEY, SAMPLE_PROFILES);
  const matched = currentProfiles.find(p => p.username === input.email.split('@')[0]) || currentProfiles[0];
  setStoredItem(MOCK_USER_STORAGE_KEY, { id: matched.id, email: input.email });
  return { user: { id: matched.id, email: input.email }, profile: matched };
}

export async function logoutUser() {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }
  setStoredItem(MOCK_USER_STORAGE_KEY, null);
}

export async function resetPassword(email: string) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/settings`,
    });
    if (error) throw error;
  }
  return true;
}

export const resetPasswordRequest = resetPassword;
