-- 002_rls_policies.sql
-- Row Level Security (RLS) policies for MangaVerse

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manga ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manga_genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manga_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapter_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anime ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anime_episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watch_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.view_events ENABLE ROW LEVEL SECURITY;

-- Helper functions for role checking
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_moderator()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('moderator', 'admin')
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- 1. Profiles
CREATE POLICY "Public profiles are viewable by everyone" 
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" 
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 2. Genres & Tags (Public read, admin write)
CREATE POLICY "Genres are viewable by everyone" 
  ON public.genres FOR SELECT USING (true);

CREATE POLICY "Tags are viewable by everyone" 
  ON public.tags FOR SELECT USING (true);

CREATE POLICY "Admins can manage genres" 
  ON public.genres FOR ALL USING (public.is_admin());

CREATE POLICY "Admins can manage tags" 
  ON public.tags FOR ALL USING (public.is_admin());

-- 3. Manga
CREATE POLICY "Published manga is viewable by everyone" 
  ON public.manga FOR SELECT 
  USING (status IN ('ongoing', 'completed', 'hiatus') OR creator_id = auth.uid() OR public.is_moderator());

CREATE POLICY "Creators can create manga" 
  ON public.manga FOR INSERT 
  WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update own manga" 
  ON public.manga FOR UPDATE 
  USING (auth.uid() = creator_id OR public.is_admin());

CREATE POLICY "Creators can delete own manga" 
  ON public.manga FOR DELETE 
  USING (auth.uid() = creator_id OR public.is_admin());

-- Manga genres and tags junctions
CREATE POLICY "Manga genres viewable by everyone" ON public.manga_genres FOR SELECT USING (true);
CREATE POLICY "Creators can manage manga genres" ON public.manga_genres FOR ALL USING (
  EXISTS (SELECT 1 FROM public.manga WHERE id = manga_id AND creator_id = auth.uid()) OR public.is_admin()
);

CREATE POLICY "Manga tags viewable by everyone" ON public.manga_tags FOR SELECT USING (true);
CREATE POLICY "Creators can manage manga tags" ON public.manga_tags FOR ALL USING (
  EXISTS (SELECT 1 FROM public.manga WHERE id = manga_id AND creator_id = auth.uid()) OR public.is_admin()
);

-- 4. Chapters
CREATE POLICY "Published chapters viewable by everyone" 
  ON public.chapters FOR SELECT 
  USING (status = 'published' OR EXISTS (SELECT 1 FROM public.manga WHERE id = manga_id AND creator_id = auth.uid()) OR public.is_moderator());

CREATE POLICY "Creators can insert chapters for their own manga" 
  ON public.chapters FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.manga WHERE id = manga_id AND creator_id = auth.uid()));

CREATE POLICY "Creators can update chapters for their own manga" 
  ON public.chapters FOR UPDATE 
  USING (EXISTS (SELECT 1 FROM public.manga WHERE id = manga_id AND creator_id = auth.uid()) OR public.is_admin());

CREATE POLICY "Creators can delete chapters for their own manga" 
  ON public.chapters FOR DELETE 
  USING (EXISTS (SELECT 1 FROM public.manga WHERE id = manga_id AND creator_id = auth.uid()) OR public.is_admin());

-- 5. Chapter Pages
CREATE POLICY "Chapter pages viewable if chapter accessible" 
  ON public.chapter_pages FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.chapters c
      JOIN public.manga m ON m.id = c.manga_id
      WHERE c.id = chapter_id AND (c.status = 'published' OR m.creator_id = auth.uid() OR public.is_moderator())
    )
  );

CREATE POLICY "Creators can insert chapter pages" 
  ON public.chapter_pages FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.chapters c
      JOIN public.manga m ON m.id = c.manga_id
      WHERE c.id = chapter_id AND m.creator_id = auth.uid()
    )
  );

CREATE POLICY "Creators can delete chapter pages" 
  ON public.chapter_pages FOR DELETE 
  USING (
    EXISTS (
      SELECT 1 FROM public.chapters c
      JOIN public.manga m ON m.id = c.manga_id
      WHERE c.id = chapter_id AND (m.creator_id = auth.uid() OR public.is_admin())
    )
  );

-- 6. Books & Book Chapters
CREATE POLICY "Books viewable by everyone" ON public.books FOR SELECT USING (true);
CREATE POLICY "Creators can create books" ON public.books FOR INSERT WITH CHECK (auth.uid() = creator_id);
CREATE POLICY "Creators can update own books" ON public.books FOR UPDATE USING (auth.uid() = creator_id OR public.is_admin());
CREATE POLICY "Creators can delete own books" ON public.books FOR DELETE USING (auth.uid() = creator_id OR public.is_admin());

CREATE POLICY "Book chapters viewable by everyone" ON public.book_chapters FOR SELECT USING (true);
CREATE POLICY "Creators can manage book chapters" ON public.book_chapters FOR ALL USING (
  EXISTS (SELECT 1 FROM public.books WHERE id = book_id AND creator_id = auth.uid()) OR public.is_admin()
);

-- 7. Anime & Episodes
CREATE POLICY "Anime viewable by everyone" ON public.anime FOR SELECT USING (true);
CREATE POLICY "Anime episodes viewable by everyone" ON public.anime_episodes FOR SELECT USING (true);
CREATE POLICY "Admins can manage anime" ON public.anime FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage anime episodes" ON public.anime_episodes FOR ALL USING (public.is_admin());

-- 8. Bookmarks
CREATE POLICY "Users can view own bookmarks" ON public.bookmarks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own bookmarks" ON public.bookmarks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own bookmarks" ON public.bookmarks FOR DELETE USING (auth.uid() = user_id);

-- 9. Reading & Watch Progress
CREATE POLICY "Users can view own reading progress" ON public.reading_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can upsert own reading progress" ON public.reading_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own watch progress" ON public.watch_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can upsert own watch progress" ON public.watch_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 10. Follows & Likes & Ratings
CREATE POLICY "Follows viewable by everyone" ON public.follows FOR SELECT USING (true);
CREATE POLICY "Users can manage own follows" ON public.follows FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Likes viewable by everyone" ON public.likes FOR SELECT USING (true);
CREATE POLICY "Users can manage own likes" ON public.likes FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Ratings viewable by everyone" ON public.ratings FOR SELECT USING (true);
CREATE POLICY "Users can manage own ratings" ON public.ratings FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 11. Comments
CREATE POLICY "Comments viewable by everyone" ON public.comments FOR SELECT USING (true);
CREATE POLICY "Users can create comments" ON public.comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own comments" ON public.comments FOR UPDATE USING (auth.uid() = user_id OR public.is_moderator());
CREATE POLICY "Users can delete own comments" ON public.comments FOR DELETE USING (auth.uid() = user_id OR public.is_moderator());

-- 12. Notifications
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications (mark read)" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

-- 13. Reports
CREATE POLICY "Users can create reports" ON public.reports FOR INSERT WITH CHECK (auth.uid() = reporter_id);
CREATE POLICY "Moderators can view and manage reports" ON public.reports FOR ALL USING (public.is_moderator());

-- 14. View events (Analytics logging)
CREATE POLICY "Anyone can insert view events" ON public.view_events FOR INSERT WITH CHECK (true);
CREATE POLICY "Only admins/creators view aggregated events" ON public.view_events FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
