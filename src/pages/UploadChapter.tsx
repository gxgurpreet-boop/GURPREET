// src/pages/UploadChapter.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  UploadCloud,
  FileImage,
  Trash2,
  MoveUp,
  MoveDown,
  CheckCircle2,
} from 'lucide-react';
import { chapterSchema, ChapterInput } from '../lib/validations';
import { getMangaList } from '../services/mangaService';
import { getChapters, createChapter, saveChapterPages } from '../services/chapterService';
import { uploadChapterPage, validateImageFile } from '../services/storageService';
import { Manga } from '../types/manga';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/ToastContext';
import { LoadingState } from '../components/ui/LoadingState';

interface UploadedPagePreview {
  id: string;
  file?: File;
  previewUrl: string;
  pageNumber: number;
}

export const UploadChapter: React.FC = () => {
  const { mangaId } = useParams<{ mangaId: string }>();
  const { user } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [manga, setManga] = useState<Manga | null>(null);
  const [pages, setPages] = useState<UploadedPagePreview[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ChapterInput>({
    resolver: zodResolver(chapterSchema),
    defaultValues: {
      chapter_number: 1,
      title: 'Chapter 1',
      description: '',
      status: 'published',
      rights_confirmed: true,
    },
  });

  useEffect(() => {
    const init = async () => {
      if (!mangaId) return;
      try {
        setLoading(true);
        const res = await getMangaList({});
        const found = res.manga.find((m) => m.id === mangaId);
        if (found) {
          setManga(found);
          const chs = await getChapters(found.id);
          const nextNum = chs.length + 1;
          setValue('chapter_number', nextNum);
          setValue('title', `Chapter ${nextNum}`);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [mangaId, setValue]);

  const handleFilesDrop = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const newPages: UploadedPagePreview[] = [];
    const currentLen = pages.length;

    const filesArray = Array.from(fileList) as File[];
    filesArray.forEach((file: File, index: number) => {
      const val = validateImageFile(file);
      if (val.valid) {
        newPages.push({
          id: `p-${Date.now()}-${index}`,
          file,
          previewUrl: URL.createObjectURL(file),
          pageNumber: currentLen + index + 1,
        });
      }
    });

    setPages((prev) => [...prev, ...newPages]);
  };

  const movePage = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= pages.length) return;
    const copy = [...pages];
    const item = copy.splice(fromIndex, 1)[0];
    copy.splice(toIndex, 0, item);
    const renumbered = copy.map((p, idx) => ({ ...p, pageNumber: idx + 1 }));
    setPages(renumbered);
  };

  const removePage = (id: string) => {
    const filtered = pages.filter((p) => p.id !== id);
    const renumbered = filtered.map((p, idx) => ({ ...p, pageNumber: idx + 1 }));
    setPages(renumbered);
  };

  const onSubmit = async (data: ChapterInput) => {
    if (!user || !manga) return;
    if (pages.length === 0) {
      error('Please upload at least one page image for this chapter.');
      return;
    }

    try {
      setUploading(true);

      // 1. Create Chapter record
      const createdChapter = await createChapter(manga.id, data);

      // 2. Upload pages
      const savedPageRecords = [];
      for (const page of pages) {
        let pageUrl = page.previewUrl;
        let pagePath = `pages/${page.pageNumber}.webp`;

        if (page.file) {
          const res = await uploadChapterPage(
            user.id,
            manga.id,
            createdChapter.id,
            page.pageNumber,
            page.file
          );
          pageUrl = res.image_url;
          pagePath = res.image_path;
        }

        savedPageRecords.push({
          page_number: page.pageNumber,
          image_path: pagePath,
          image_url: pageUrl,
        });
      }

      await saveChapterPages(createdChapter.id, savedPageRecords);

      success(`Chapter ${data.chapter_number} published successfully with ${pages.length} pages!`);
      navigate(`/manga/${manga.slug}`);
    } catch (err: any) {
      error(err.message || 'Failed to publish chapter');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return <LoadingState message="Preparing chapter uploader..." className="min-h-[70vh]" />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-16">
      <div className="flex items-center gap-3">
        <Link
          to="/creator"
          className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-white">
            Upload Chapter — {manga?.title || 'Manga'}
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Add chapter metadata and drag-and-drop your webtoon or manga pages
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Chapter Metadata */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold text-white text-sm pb-2 border-b border-zinc-800">
            Chapter Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Chapter Number *
              </label>
              <input
                type="number"
                step="0.1"
                {...register('chapter_number', { valueAsNumber: true })}
                className="w-full p-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
              />
              {errors.chapter_number && (
                <p className="text-[11px] text-rose-400 mt-1">{errors.chapter_number.message}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Chapter Title *
              </label>
              <input
                type="text"
                placeholder="e.g. Awakening in the Fog"
                {...register('title')}
                className="w-full p-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
              />
              {errors.title && (
                <p className="text-[11px] text-rose-400 mt-1">{errors.title.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Chapter Notes or Summary (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Leave a message for your readers or describe this episode..."
              {...register('description')}
              className="w-full p-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl flex items-start gap-3">
            <input
              id="rights_confirmed_chap"
              type="checkbox"
              {...register('rights_confirmed')}
              className="mt-1 accent-indigo-500 w-4 h-4 rounded"
            />
            <label htmlFor="rights_confirmed_chap" className="text-xs text-zinc-300 leading-relaxed cursor-pointer">
              I confirm that this chapter content conforms with MangaVerse copyright guidelines and is safe for readers.
            </label>
          </div>
          {errors.rights_confirmed && (
            <p className="text-[11px] text-rose-400">{errors.rights_confirmed.message}</p>
          )}
        </div>

        {/* Multi-Page Upload Box */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
            <div>
              <h3 className="font-semibold text-white text-sm">Chapter Pages ({pages.length})</h3>
              <p className="text-xs text-zinc-400">
                Upload image pages in sequential order. You can drag and drop or re-order anytime.
              </p>
            </div>

            <label className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl cursor-pointer shadow-sm flex items-center gap-1.5">
              <UploadCloud className="w-4 h-4" />
              <span>Add Images</span>
              <input
                type="file"
                multiple
                accept="image/png, image/jpeg, image/webp"
                onChange={handleFilesDrop}
                className="hidden"
              />
            </label>
          </div>

          {pages.length === 0 ? (
            <label className="border-2 border-dashed border-zinc-700 hover:border-indigo-500 rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-colors">
              <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-indigo-400 mb-3">
                <FileImage className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-semibold text-white">Drag & drop your chapter images</h4>
              <p className="text-xs text-zinc-500 mt-1">Select multiple PNG, JPEG, or WebP files</p>
              <input
                type="file"
                multiple
                accept="image/png, image/jpeg, image/webp"
                onChange={handleFilesDrop}
                className="hidden"
              />
            </label>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
              {pages.map((page, index) => (
                <div
                  key={page.id}
                  className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden p-2 flex flex-col items-center text-center relative group"
                >
                  <span className="text-[11px] font-bold text-indigo-400 mb-1.5">
                    Page {page.pageNumber}
                  </span>
                  <div className="aspect-[3/4] w-full rounded-lg overflow-hidden bg-zinc-900 mb-2">
                    <img
                      src={page.previewUrl}
                      alt={`Page ${page.pageNumber}`}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex items-center gap-1 w-full justify-between pt-1 border-t border-zinc-800/80">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => movePage(index, index - 1)}
                      className="p-1 hover:bg-zinc-800 rounded text-zinc-400 disabled:opacity-30"
                      title="Move Up"
                    >
                      <MoveUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === pages.length - 1}
                      onClick={() => movePage(index, index + 1)}
                      className="p-1 hover:bg-zinc-800 rounded text-zinc-400 disabled:opacity-30"
                      title="Move Down"
                    >
                      <MoveDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePage(page.id)}
                      className="p-1 hover:bg-rose-950/40 rounded text-rose-400"
                      title="Remove Page"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
          <Link
            to="/creator"
            className="px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-medium rounded-xl border border-zinc-800"
          >
            Cancel
          </Link>
          <button
            id="btn-publish-chapter-submit"
            type="submit"
            disabled={uploading || pages.length === 0}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-md flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{uploading ? 'Uploading Chapter Pages...' : 'Publish Chapter'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
