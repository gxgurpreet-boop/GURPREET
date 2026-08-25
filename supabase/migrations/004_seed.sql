-- 004_seed.sql
-- Seed Data for MangaVerse

-- 1. Insert Genres
INSERT INTO public.genres (id, name, slug) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Action', 'action'),
  ('00000000-0000-0000-0000-000000000002', 'Fantasy', 'fantasy'),
  ('00000000-0000-0000-0000-000000000003', 'Sci-Fi', 'sci-fi'),
  ('00000000-0000-0000-0000-000000000004', 'Supernatural', 'supernatural'),
  ('00000000-0000-0000-0000-000000000005', 'Adventure', 'adventure'),
  ('00000000-0000-0000-0000-000000000006', 'Mystery', 'mystery'),
  ('00000000-0000-0000-0000-000000000007', 'Cyberpunk', 'cyberpunk'),
  ('00000000-0000-0000-0000-000000000008', 'Romance', 'romance')
ON CONFLICT (slug) DO NOTHING;

-- 2. Insert Tags
INSERT INTO public.tags (id, name, slug) VALUES
  ('10000000-0000-0000-0000-000000000001', 'Full Color', 'full-color'),
  ('10000000-0000-0000-0000-000000000002', 'Webtoon', 'webtoon'),
  ('10000000-0000-0000-0000-000000000003', 'Martial Arts', 'martial-arts'),
  ('10000000-0000-0000-0000-000000000004', 'Magic', 'magic'),
  ('10000000-0000-0000-0000-000000000005', 'Mecha', 'mecha'),
  ('10000000-0000-0000-0000-000000000006', 'Time Travel', 'time-travel')
ON CONFLICT (slug) DO NOTHING;

-- 3. Seed Authorized Anime
INSERT INTO public.anime (id, title, slug, description, poster_url, banner_url, genres, status, season, year, rating, provider, external_id) VALUES
  (
    '20000000-0000-0000-0000-000000000001',
    'Starfall Academy',
    'starfall-academy',
    'In a floating citadel high above Earth, stellar cadets harness constellation energy to defend the cosmos from void incursions.',
    'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1600&auto=format&fit=crop&q=80',
    ARRAY['Action', 'Sci-Fi', 'Magic'],
    'ongoing',
    'Spring',
    2026,
    'PG-13',
    'Studio Stellar (Official)',
    'SFA-2026'
  ),
  (
    '20000000-0000-0000-0000-000000000002',
    'Neon Horizon',
    'neon-horizon',
    'A rogue neural hacker uncovers a clandestine AI syndicate controlling Tokyo 2099 beneath the holographic neon rain.',
    'https://images.unsplash.com/photo-1563089145-599997674d42?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1600&auto=format&fit=crop&q=80',
    ARRAY['Cyberpunk', 'Mystery', 'Action'],
    'completed',
    'Winter',
    2025,
    'TV-14',
    'CyberPulse Media',
    'NH-2025'
  ),
  (
    '20000000-0000-0000-0000-000000000003',
    'Moon Warriors',
    'moon-warriors',
    'Ancient lunar guardians awaken to protect the earth when the lunar eclipse breaks the thousand-year dimensional seal.',
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1600&auto=format&fit=crop&q=80',
    ARRAY['Fantasy', 'Supernatural', 'Adventure'],
    'ongoing',
    'Summer',
    2026,
    'PG-13',
    'Lunar Wave Entertainment',
    'MW-2026'
  )
ON CONFLICT (slug) DO NOTHING;

-- 4. Seed Anime Episodes
INSERT INTO public.anime_episodes (id, anime_id, episode_number, title, description, duration, thumbnail_url, stream_url, provider) VALUES
  (
    '30000000-0000-0000-0000-000000000001',
    '20000000-0000-0000-0000-000000000001',
    1,
    'Ignition of the Astral Gate',
    'Cadet Kai unlocks his dormant stellar resonance during the annual cadet trial.',
    '23m 45s',
    'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    'Studio Stellar'
  ),
  (
    '30000000-0000-0000-0000-000000000002',
    '20000000-0000-0000-0000-000000000001',
    2,
    'Echoes in the Void',
    'The squadron encounters a rogue void scout ship drifting in sector 7.',
    '24m 10s',
    'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    'Studio Stellar'
  )
ON CONFLICT (anime_id, episode_number) DO NOTHING;
