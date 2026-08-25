// src/lib/validations.ts
import { z } from 'zod';

export const registerSchema = z
  .object({
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username cannot exceed 30 characters')
      .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
    display_name: z
      .string()
      .min(2, 'Display name must be at least 2 characters')
      .max(50, 'Display name cannot exceed 50 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    role: z.enum(['reader', 'creator']),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const profileSchema = z.object({
  username: z.string().min(3).max(30).optional(),
  display_name: z.string().min(2, 'Display name must be at least 2 characters').max(50),
  bio: z.string().max(500, 'Bio cannot exceed 500 characters').optional(),
  avatar_url: z.string().optional(),
  banner_url: z.string().optional(),
  website: z.string().optional(),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export const mangaSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters').max(100, 'Title cannot exceed 100 characters'),
  alternative_title: z.string().max(100).optional(),
  description: z.string().min(10, 'Description must be at least 10 characters').max(2000, 'Description is too long'),
  cover_url: z.string().min(1, 'Please enter or upload a valid cover image URL'),
  banner_url: z.string().optional(),
  language: z.string().optional(),
  content_rating: z.enum(['everyone', 'teen', 'mature']),
  status: z.enum(['draft', 'ongoing', 'completed', 'hiatus']),
  genres: z.array(z.string()).min(1, 'Select at least one genre'),
  tags: z.array(z.string()).optional(),
  rights_confirmed: z.boolean(),
});

export type MangaInput = z.infer<typeof mangaSchema>;

export const chapterSchema = z.object({
  chapter_number: z.number().positive('Chapter number must be greater than 0'),
  title: z.string().min(1, 'Chapter title is required').max(100),
  description: z.string().max(500).optional(),
  status: z.enum(['draft', 'scheduled', 'published']),
  scheduled_at: z.string().optional().nullable(),
  rights_confirmed: z.boolean(),
});

export type ChapterInput = z.infer<typeof chapterSchema>;

export const bookSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters').max(120),
  author_name: z.string().min(2, 'Author name is required').max(60),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  cover_url: z.string().min(1, 'Please provide a valid cover image URL'),
  language: z.string().optional(),
  status: z.enum(['draft', 'ongoing', 'completed', 'hiatus']),
  initial_chapter_title: z.string().min(2, 'Chapter title is required'),
  initial_chapter_content: z.string().min(50, 'Chapter story content must be at least 50 characters'),
  rights_confirmed: z.boolean(),
});

export type BookInput = z.infer<typeof bookSchema>;

export const commentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(1000, 'Comment cannot exceed 1000 characters'),
});

export type CommentInput = z.infer<typeof commentSchema>;

export const reportSchema = z.object({
  reason: z.enum(['copyright', 'inappropriate', 'spam', 'harassment', 'other']),
  description: z.string().min(5, 'Please provide more details on this report').max(500),
});

export type ReportInput = z.infer<typeof reportSchema>;
