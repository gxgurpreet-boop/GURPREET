// src/services/storageService.ts
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_COVER_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_PAGE_SIZE = 10 * 1024 * 1024; // 10MB

export function validateImageFile(file: File, maxSize = MAX_COVER_SIZE): { valid: boolean; error?: string } {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return { valid: false, error: 'Only JPEG, PNG, and WebP images are allowed.' };
  }
  if (file.size > maxSize) {
    const mb = Math.round(maxSize / (1024 * 1024));
    return { valid: false, error: `File size exceeds maximum limit of ${mb}MB.` };
  }
  return { valid: true };
}

export async function uploadAvatar(
  userId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  const validation = validateImageFile(file, MAX_COVER_SIZE);
  if (!validation.valid) throw new Error(validation.error);

  if (onProgress) onProgress(30);

  if (isSupabaseConfigured) {
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId}/avatar-${Date.now()}.${fileExt}`;
    const { error } = await supabase.storage.from('avatars').upload(filePath, file, {
      upsert: true,
    });
    if (error) throw error;
    if (onProgress) onProgress(100);
    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath);
    return publicUrl;
  }

  // Preview local conversion
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (onProgress) onProgress(100);
      resolve(reader.result as string);
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadMangaCover(
  userId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  const validation = validateImageFile(file, MAX_COVER_SIZE);
  if (!validation.valid) throw new Error(validation.error);

  if (onProgress) onProgress(30);

  if (isSupabaseConfigured) {
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId}/covers/${Date.now()}.${fileExt}`;
    const { error } = await supabase.storage.from('manga-covers').upload(filePath, file, {
      upsert: true,
    });
    if (error) throw error;
    if (onProgress) onProgress(100);
    const { data: { publicUrl } } = supabase.storage.from('manga-covers').getPublicUrl(filePath);
    return publicUrl;
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (onProgress) onProgress(100);
      resolve(reader.result as string);
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadMangaBanner(
  userId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  return uploadMangaCover(userId, file, onProgress);
}

export async function uploadBookCover(
  userId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  const validation = validateImageFile(file, MAX_COVER_SIZE);
  if (!validation.valid) throw new Error(validation.error);

  if (onProgress) onProgress(30);

  if (isSupabaseConfigured) {
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId}/book-covers/${Date.now()}.${fileExt}`;
    const { error } = await supabase.storage.from('book-covers').upload(filePath, file, {
      upsert: true,
    });
    if (error) throw error;
    if (onProgress) onProgress(100);
    const { data: { publicUrl } } = supabase.storage.from('book-covers').getPublicUrl(filePath);
    return publicUrl;
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (onProgress) onProgress(100);
      resolve(reader.result as string);
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadChapterPage(
  userId: string,
  mangaId: string,
  chapterId: string,
  pageNumber: number,
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ image_path: string; image_url: string }> {
  const validation = validateImageFile(file, MAX_PAGE_SIZE);
  if (!validation.valid) throw new Error(validation.error);

  const path = `${userId}/${mangaId}/${chapterId}/${pageNumber}.webp`;

  if (isSupabaseConfigured) {
    const { error } = await supabase.storage.from('manga-pages').upload(path, file, {
      upsert: true,
      contentType: 'image/webp',
    });
    if (error) throw error;
    if (onProgress) onProgress(100);
    const { data: { publicUrl } } = supabase.storage.from('manga-pages').getPublicUrl(path);
    return { image_path: path, image_url: publicUrl };
  }

  const url: string = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (onProgress) onProgress(100);
      resolve(reader.result as string);
    };
    reader.readAsDataURL(file);
  });

  return { image_path: path, image_url: url };
}
