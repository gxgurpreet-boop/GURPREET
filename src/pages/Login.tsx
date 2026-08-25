// src/pages/Login.tsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpen, LogIn, AlertCircle } from 'lucide-react';
import { loginSchema, LoginInput } from '../lib/validations';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/ToastContext';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      setAuthError(null);
      await login(data);
      success('Welcome back to MangaVerse!');
      navigate('/');
    } catch (err: any) {
      setAuthError(err.message || 'Invalid email or password.');
      error(err.message || 'Authentication failed');
    }
  };

  const handleQuickDemo = (role: 'reader' | 'creator' | 'admin') => {
    if (role === 'creator') {
      setValue('email', 'kenji@mangaverse.dev');
      setValue('password', 'password123');
    } else if (role === 'admin') {
      setValue('email', 'admin@mangaverse.dev');
      setValue('password', 'password123');
    } else {
      setValue('email', 'ayumi@mangaverse.dev');
      setValue('password', 'password123');
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#121214] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#FF4D00] flex items-center justify-center text-white mx-auto mb-3 shadow-lg shadow-[#FF4D00]/30">
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Welcome Back</h1>
          <p className="text-xs text-gray-400 mt-1">Sign in to your MangaVerse account</p>
        </div>

        {/* Demo Fast Login Pills */}
        <div className="mb-6 p-3 bg-[#050505] border border-white/5 rounded-2xl">
          <p className="text-[11px] font-medium text-gray-400 mb-2 text-center">
            Quick fill demo accounts:
          </p>
          <div className="flex gap-2 justify-center">
            <button
              type="button"
              id="btn-demo-creator"
              onClick={() => handleQuickDemo('creator')}
              className="px-3 py-1 bg-[#FF4D00]/20 hover:bg-[#FF4D00]/30 text-[#FF4D00] text-xs font-bold rounded-full border border-[#FF4D00]/40 transition-colors"
            >
              Creator
            </button>
            <button
              type="button"
              id="btn-demo-reader"
              onClick={() => handleQuickDemo('reader')}
              className="px-3 py-1 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-medium rounded-full border border-white/10 transition-colors"
            >
              Reader
            </button>
            <button
              type="button"
              id="btn-demo-admin"
              onClick={() => handleQuickDemo('admin')}
              className="px-3 py-1 bg-purple-950/60 hover:bg-purple-900/80 text-purple-300 text-xs font-medium rounded-full border border-purple-800/40 transition-colors"
            >
              Admin
            </button>
          </div>
        </div>

        {authError && (
          <div className="mb-4 p-3 bg-rose-950/60 border border-rose-800 text-rose-300 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              {...register('email')}
              className="w-full p-3 bg-[#050505] border border-white/10 rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-[#FF4D00] transition-colors"
            />
            {errors.email && (
              <p className="text-[11px] text-rose-400 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-gray-300">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs text-[#FF4D00] hover:text-[#FF6A00] transition-colors"
              >
                Forgot?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              placeholder="••••••••"
              {...register('password')}
              className="w-full p-3 bg-[#050505] border border-white/10 rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-[#FF4D00] transition-colors"
            />
            {errors.password && (
              <p className="text-[11px] text-rose-400 mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            id="btn-submit-login"
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-3 bg-[#FF4D00] hover:bg-[#FF6A00] disabled:opacity-50 text-white text-sm font-bold rounded-full shadow-lg shadow-[#FF4D00]/25 transition-all flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#FF4D00] hover:text-[#FF6A00] font-bold">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
};
