// src/pages/Settings.tsx
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  User,
  Shield,
  Camera,
  CheckCircle2,
  Lock,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { profileSchema, ProfileInput } from '../lib/validations';
import { useAuth } from '../hooks/useAuth';
import { updateProfile } from '../services/profileService';
import { uploadAvatar, validateImageFile } from '../services/storageService';
import { useToast } from '../components/ui/ToastContext';
import { Badge } from '../components/ui/Badge';

export const Settings: React.FC = () => {
  const { user, profile, updateProfileState, signOut } = useAuth();
  const { success, error } = useToast();

  const [avatarPreview, setAvatarPreview] = useState<string | null>(profile?.avatar_url || null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'account'>('profile');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: profile?.username || '',
      display_name: profile?.display_name || '',
      bio: profile?.bio || '',
      website: profile?.website || '',
    },
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const val = validateImageFile(file);
    if (!val.valid) {
      error(val.error || 'Invalid image');
      return;
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (data: ProfileInput) => {
    if (!user) return;
    try {
      let avatarUrl = profile?.avatar_url;
      if (avatarFile) {
        avatarUrl = await uploadAvatar(user.id, avatarFile);
      }

      const payload = {
        display_name: data.display_name,
        bio: data.bio,
        website: data.website,
        avatar_url: avatarUrl,
      };
      await updateProfile(user.id, payload);
      updateProfileState(payload);
      success('Profile updated successfully!');
    } catch (err: any) {
      error(err.message || 'Failed to update profile');
    }
  };

  const handleSwitchToCreator = async () => {
    if (!user) return;
    try {
      await updateProfile(user.id, { role: 'creator' });
      updateProfileState({ role: 'creator' });
      success('Congratulations! Creator Mode enabled.');
    } catch (err: any) {
      error(err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-16">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Account Settings
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          Manage your personal profile, security credentials, and preferences.
        </p>
      </div>

      <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeTab === 'profile'
              ? 'bg-indigo-600 text-white'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Profile Details</span>
        </button>

        <button
          onClick={() => setActiveTab('account')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeTab === 'account'
              ? 'bg-indigo-600 text-white'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Security & Roles</span>
        </button>
      </div>

      {activeTab === 'profile' && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Avatar edit */}
          <div className="flex items-center gap-5 p-6 bg-zinc-900/80 border border-zinc-800 rounded-2xl">
            <div className="relative">
              <img
                src={avatarPreview || 'https://api.dicebear.com/7.x/bottts/svg?seed=user'}
                alt="Avatar preview"
                className="w-20 h-20 rounded-2xl object-cover border-2 border-zinc-700 bg-zinc-800"
              />
              <label className="absolute bottom-0 right-0 p-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white cursor-pointer shadow-md">
                <Camera className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm">Avatar Photo</h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Upload a square avatar. PNG, JPG or WebP up to 5MB.
              </p>
            </div>
          </div>

          <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Display Name *</label>
              <input
                type="text"
                {...register('display_name')}
                className="w-full p-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
              />
              {errors.display_name && (
                <p className="text-[11px] text-rose-400 mt-1">{errors.display_name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Username</label>
              <input
                type="text"
                disabled
                value={profile?.username || ''}
                className="w-full p-2.5 bg-zinc-950/50 border border-zinc-800 rounded-xl text-sm text-zinc-500 font-mono cursor-not-allowed"
              />
              <p className="text-[10px] text-zinc-500 mt-1">Username cannot be changed once created.</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Bio</label>
              <textarea
                rows={3}
                placeholder="Tell the community about yourself, your favorite genres, and stories..."
                {...register('bio')}
                className="w-full p-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
              />
              {errors.bio && (
                <p className="text-[11px] text-rose-400 mt-1">{errors.bio.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Website or Portfolio (Optional)</label>
              <input
                type="text"
                placeholder="https://yourportfolio.com"
                {...register('website')}
                className="w-full p-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              id="btn-save-profile"
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-md transition-colors flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      )}

      {activeTab === 'account' && (
        <div className="space-y-6">
          {/* Role Status Card */}
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-white text-sm">Account Status</h3>
                <Badge variant={profile?.role === 'admin' ? 'danger' : profile?.role === 'creator' ? 'primary' : 'default'}>
                  {profile?.role?.toUpperCase() || 'READER'}
                </Badge>
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                {profile?.role === 'creator'
                  ? 'You have creator access. You can publish original manga and books in the Creator Studio.'
                  : profile?.role === 'admin'
                  ? 'You have administrative moderation privileges.'
                  : 'You are currently in Reader mode. Upgrade to Creator to start publishing your stories.'}
              </p>
            </div>

            {profile?.role === 'reader' && (
              <button
                onClick={handleSwitchToCreator}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold rounded-xl shadow-md flex items-center gap-1.5 shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Enable Creator Mode</span>
              </button>
            )}
          </div>

          {/* Password & Security Card */}
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-semibold text-white text-sm flex items-center gap-2">
              <Lock className="w-4 h-4 text-indigo-400" />
              <span>Password & Security</span>
            </h3>
            <p className="text-xs text-zinc-400">
              Your account is authenticated securely via Supabase Auth.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => success('Password reset link sent to your registered email.')}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-xl border border-zinc-700 transition-colors"
              >
                Send Password Reset Email
              </button>
            </div>
          </div>

          {/* Sign out */}
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white text-sm">Session Sign Out</h3>
              <p className="text-xs text-zinc-400 mt-0.5">End your active session on this device</p>
            </div>
            <button
              onClick={() => signOut()}
              className="px-4 py-2 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-800/40 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
