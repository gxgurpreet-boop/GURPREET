-- 003_storage.sql
-- Storage buckets and security policies for MangaVerse

-- 1. Create Buckets
INSERT INTO storage.buckets (id, name, public) VALUES 
  ('avatars', 'avatars', true),
  ('banners', 'banners', true),
  ('manga-covers', 'manga-covers', true),
  ('manga-pages', 'manga-pages', true),
  ('book-covers', 'book-covers', true),
  ('anime-posters', 'anime-posters', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Avatars Storage Policy (Public Read, Owner Write)
CREATE POLICY "Avatar images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own avatar"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own avatar"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- 3. Manga Covers Storage Policy
CREATE POLICY "Manga covers are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'manga-covers');

CREATE POLICY "Authenticated users can upload manga covers"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'manga-covers' AND auth.role() = 'authenticated');

-- 4. Manga Pages Storage Policy (Restricted to Authenticated Creator Path)
-- Pattern: manga-pages/{user_id}/{manga_id}/{chapter_id}/{page_number}.webp
CREATE POLICY "Manga pages are viewable by everyone"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'manga-pages');

CREATE POLICY "Creators can upload pages under their user_id"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'manga-pages' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Creators can delete their uploaded pages"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'manga-pages' AND auth.uid()::text = (storage.foldername(name))[1]);

-- 5. Book Covers Storage Policy
CREATE POLICY "Book covers are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'book-covers');

CREATE POLICY "Authenticated users can upload book covers"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'book-covers' AND auth.role() = 'authenticated');
