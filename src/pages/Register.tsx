// src/pages/Register.tsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpen, UserPlus, AlertCircle } from 'lucide-react';
import { registerSchema, RegisterInput } from '../lib/validations';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/ToastContext';

export const Register: React.FC = () => {
  const { register: signup } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      username: '',
      display_name: '',
      role: 'reader',
    },
  });

  const onSubmit = async (data: RegisterInput) => {
    try {
      setAuthError(null);
      await signup(data);
      success('Account created successfully! Welcome to MangaVerse.');
      navigate('/');
    } catch (err: any) {
      setAuthError(err.message || 'Registration failed.');
      error(err.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#121214] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#FF4D00] flex items-center justify-center text-white mx-auto mb-3 shadow-lg shadow-[#FF4D00]/30">
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Join MangaVerse</h1>
          <p className="text-xs text-gray-400 mt-1">Read, publish, and connect with storytellers</p>
        </div>

        {authError && (
          <div className="mb-4 p-3 bg-rose-950/60 border border-rose-800 text-rose-300 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Display Name</label>
            <input
              id="register-display-name"
              type="text"
              placeholder="e.g. Kenji Sato"
              {...register('display_name')}
              className="w-full p-2.5 bg-[#050505] border border-white/10 rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-[#FF4D00] transition-colors"
            />
            {errors.display_name && (
              <p className="text-[11px] text-rose-400 mt-1">{errors.display_name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Username</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">@</span>
              <input
                id="register-username"
                type="text"
                placeholder="kenji_art"
                {...register('username')}
                className="w-full pl-8 pr-3 py-2.5 bg-[#050505] border border-white/10 rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-[#FF4D00] transition-colors"
              />
            </div>
            {errors.username && (
              <p className="text-[11px] text-rose-400 mt-1">{errors.username.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Email</label>
            <input
              id="register-email"
              type="email"
              placeholder="you@example.com"
              {...register('email')}
              className="w-full p-2.5 bg-[#050505] border border-white/10 rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-[#FF4D00] transition-colors"
            />
            {errors.email && (
              <p className="text-[11px] text-rose-400 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Password</label>
              <input
                id="register-password"
                type="password"
                placeholder="8+ characters"
                {...register('password')}
                className="w-full p-2.5 bg-[#050505] border border-white/10 rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-[#FF4D00] transition-colors"
              />
              {errors.password && (
                <p className="text-[11px] text-rose-400 mt-1">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Confirm Password</label>
              <input
                id="register-confirm-password"
                type="password"
                placeholder="Repeat password"
                {...register('confirmPassword')}
                className="w-full p-2.5 bg-[#050505] border border-white/10 rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-[#FF4D00] transition-colors"
              />
              {errors.confirmPassword && (
                <p className="text-[11px] text-rose-400 mt-1">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">I want to:</label>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-2 p-2.5 bg-[#050505] border border-white/10 rounded-xl cursor-pointer hover:border-[#FF4D00]/50 text-xs transition-colors">
                <input
                  type="radio"
                  value="reader"
                  {...register('role')}
                  className="text-[#FF4D00] focus:ring-[#FF4D00]"
                />
                <span className="text-gray-200">Read & Explore</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 bg-[#050505] border border-white/10 rounded-xl cursor-pointer hover:border-[#FF4D00]/50 text-xs transition-colors">
                <input
                  type="radio"
                  value="creator"
                  {...register('role')}
                  className="text-[#FF4D00] focus:ring-[#FF4D00]"
                />
                <span className="text-gray-200">Publish Manga / Books</span>
              </label>
            </div>
          </div>

          <button
            id="btn-submit-register"
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-4 py-3 bg-[#FF4D00] hover:bg-[#FF6A00] disabled:opacity-50 text-white text-sm font-bold rounded-full shadow-lg shadow-[#FF4D00]/25 transition-all flex items-center justify-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>{isSubmitting ? 'Creating Account...' : 'Sign Up'}</span>
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-[#FF4D00] hover:text-[#FF6A00] font-bold">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
