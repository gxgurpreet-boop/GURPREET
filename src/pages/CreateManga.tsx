// src/pages/CreateManga.tsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, UploadCloud, Image, Plus, Check, AlertCircle, ShieldCheck } from 'lucide-react';
import { mangaSchema, MangaInput } from '../lib/validations';
import { createManga } from '../services/mangaService';
import { uploadMangaCover, validateImageFile } from '../services/storageService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/ToastContext';
import { MANGA_GENRES } from '../lib/constants';
import { slugify } from '../lib/utils';

export const CreateManga: React.FC = () => {
  const { user, profile } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [coverPreview, setCoverPreview] = useState<string | null>(
    'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80'
  );
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [selectedGenres, setSelectedGenres] = useState<string[]>(['Action', 'Fantasy']);
  const [uploadProgress, setUploadProgress] = useState(0);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<MangaInput>({
    resolver: zodResolver(mangaSchema),
    defaultValues: {
      title: '',
      alternative_title: '',
      description: '',
      cover_url:
        'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
      banner_url: '',
      language: 'en',
      content_rating: 'teen',
      status: 'ongoing',
      genres: ['Action', 'Fantasy'],
      tags: [],
      rights_confirmed: true,
    },
  });

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      error(validation.error || 'Invalid image file');
      return;
    }

    setCoverFile(file);
    const objectUrl = URL.createObjectURL(file);
    setCoverPreview(objectUrl);
    setValue('cover_url', objectUrl);
  };

  const toggleGenre = (genreName: string) => {
    const next = selectedGenres.includes(genreName)
      ? selectedGenres.filter((g) => g !== genreName)
      : [...selectedGenres, genreName];
    setSelectedGenres(next);
    setValue('genres', next.length > 0 ? next : ['Action']);
  };

  const onSubmit = async (data: MangaInput) => {
    if (!user || !profile) {
      error('Please sign in to publish manga.');
      return;
    }

    try {
      let finalCoverUrl = data.cover_url;

      if (coverFile) {
        finalCoverUrl = await uploadMangaCover(user.id, coverFile, (pct) => setUploadProgress(pct));
      }

      const created = await createManga(user.id, {
        title: data.title,
        alternative_title: data.alternative_title || '',
        description: data.description,
        cover_url: finalCoverUrl,
        banner_url: data.banner_url || '',
        language: data.language || 'en',
        content_rating: data.content_rating,
        status: data.status,
        genres: selectedGenres.map((g) => ({
          id: `g-${g.toLowerCase()}`,
          name: g,
          slug: slugify(g),
        })),
        tags: [],
        rights_confirmed: true,
      });

      success(`"${created.title}" series published successfully!`);
      navigate(`/creator/manga/${created.id}/chapters/new`);
    } catch (err: any) {
      error(err.message || 'Failed to create manga series');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-16">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to="/creator"
          className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-white">Create New Manga Series</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Fill in the series details and artwork to create your publication listing
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Cover Art Upload Card */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider">
              Series Cover Art *
            </label>

            <div className="relative aspect-[3/4] rounded-2xl border-2 border-dashed border-zinc-700 hover:border-indigo-500 bg-zinc-900/60 overflow-hidden flex flex-col items-center justify-center text-center p-4 group transition-colors">
              {coverPreview ? (
                <>
                  <img
                    src={coverPreview}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4">
                    <p className="text-xs text-white font-medium mb-2">Change Image</p>
                    <label className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg cursor-pointer">
                      Browse File
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/webp"
                        onChange={handleCoverSelect}
                        className="hidden"
                      />
                    </label>
                  </div>
                </>
              ) : (
                <label className="cursor-pointer flex flex-col items-center justify-center w-full h-full">
                  <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-indigo-400 mb-3 group-hover:scale-110 transition-transform">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-semibold text-white">Click or drag image</span>
                  <span className="text-[10px] text-zinc-500 mt-1">JPEG, PNG, WebP (Max 5MB)</span>
                  <span className="text-[10px] text-zinc-500">Recommended: 600x800 px</span>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleCoverSelect}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-zinc-400">
                  <span>Uploading artwork...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Form Fields */}
          <div className="md:col-span-2 space-y-5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Series Title *</label>
              <input
                id="manga-input-title"
                type="text"
                placeholder="e.g. Chronicles of the Silver Blade"
                {...register('title')}
                className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
              />
              {errors.title && (
                <p className="text-[11px] text-rose-400 mt-1">{errors.title.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Alternative Title (Optional)
              </label>
              <input
                id="manga-input-alt-title"
                type="text"
                placeholder="Japanese / Romanized / Korean title"
                {...register('alternative_title')}
                className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-300 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Synopsis & Description *
              </label>
              <textarea
                id="manga-input-description"
                rows={4}
                placeholder="Hook readers with your series synopsis, world lore, and main protagonists..."
                {...register('description')}
                className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
              />
              {errors.description && (
                <p className="text-[11px] text-rose-400 mt-1">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Status</label>
                <select
                  {...register('status')}
                  className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                  <option value="hiatus">Hiatus</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Content Rating
                </label>
                <select
                  {...register('content_rating')}
                  className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="everyone">All Ages (Safe)</option>
                  <option value="teen">Teen (13+)</option>
                  <option value="mature">Mature (18+)</option>
                </select>
              </div>
            </div>

            {/* Genres Selector */}
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-2">Genres & Tags</label>
              <div className="flex flex-wrap gap-2">
                {MANGA_GENRES.map((g) => {
                  const isSelected = selectedGenres.includes(g.name);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => toggleGenre(g.name)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                          : 'bg-zinc-950 text-zinc-400 hover:text-white border-zinc-800'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      <span>{g.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rights declaration */}
            <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl flex items-start gap-3">
              <input
                id="rights_confirmed"
                type="checkbox"
                {...register('rights_confirmed')}
                className="mt-1 accent-indigo-500 w-4 h-4 rounded"
              />
              <label htmlFor="rights_confirmed" className="text-xs text-zinc-300 leading-relaxed cursor-pointer">
                I declare and confirm that I own all intellectual property rights or have lawful distribution rights for this work under MangaVerse publishing standards.
              </label>
            </div>
            {errors.rights_confirmed && (
              <p className="text-[11px] text-rose-400">{errors.rights_confirmed.message}</p>
            )}
          </div>
        </div>

        {/* Submit Bar */}
        <div className="pt-6 border-t border-zinc-800 flex justify-end gap-3">
          <Link
            to="/creator"
            className="px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-medium rounded-xl border border-zinc-800 transition-colors"
          >
            Cancel
          </Link>
          <button
            id="btn-submit-manga-series"
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-md transition-colors flex items-center gap-2"
          >
            <span>{isSubmitting ? 'Publishing Series...' : 'Create & Proceed to Chapter 1'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
