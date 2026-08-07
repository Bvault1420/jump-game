-- ============================================================
-- Run this SQL in the Supabase SQL Editor (Dashboard → SQL)
-- ============================================================

-- Games table for the mini-games platform
CREATE TABLE IF NOT EXISTS public.games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  code TEXT NOT NULL DEFAULT '// TODO: KI-Code',
  likes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Row Level Security
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;

-- Anyone can read games (public feed)
CREATE POLICY "games_select_public"
  ON public.games
  FOR SELECT
  USING (true);

-- Authenticated users can create games (creator_id must match auth user)
CREATE POLICY "games_insert_own"
  ON public.games
  FOR INSERT
  WITH CHECK (auth.uid() = creator_id);

-- Creators can update their own games (e.g. like counter sync)
CREATE POLICY "games_update_own"
  ON public.games
  FOR UPDATE
  USING (auth.uid() = creator_id);

-- Allow authenticated users to bump like counts on any game (social feed)
CREATE POLICY "games_update_likes"
  ON public.games
  FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "games_delete_own"
  ON public.games
  FOR DELETE
  USING (auth.uid() = creator_id);

CREATE INDEX IF NOT EXISTS games_created_at_idx ON public.games (created_at DESC);
CREATE INDEX IF NOT EXISTS games_likes_idx ON public.games (likes DESC);

-- ============================================================
-- DAY 4: Profiles (creator display names for feed)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_public"
  ON public.profiles
  FOR SELECT
  USING (true);

CREATE POLICY "profiles_insert_own"
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id);

-- Auto-create profile on signup (uses email prefix as display name)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, split_part(NEW.email, '@', 1))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Backfill profiles for existing users
INSERT INTO public.profiles (id, display_name)
SELECT id, split_part(email, '@', 1)
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- DAY 4: Likes table
-- ============================================================
-- id: uuid primary key
-- game_id: uuid
-- user_id: uuid
-- created_at: timestamp default now()

CREATE TABLE IF NOT EXISTS public.likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (game_id, user_id)
);

ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "likes_select_public"
  ON public.likes
  FOR SELECT
  USING (true);

CREATE POLICY "likes_insert_own"
  ON public.likes
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "likes_delete_own"
  ON public.likes
  FOR DELETE
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS likes_game_id_idx ON public.likes (game_id);

-- ============================================================
-- DAY 4: Comments table
-- ============================================================
-- id: uuid primary key
-- game_id: uuid
-- user_id: uuid
-- text: text
-- created_at: timestamp default now()

CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "comments_select_public"
  ON public.comments
  FOR SELECT
  USING (true);

CREATE POLICY "comments_insert_own"
  ON public.comments
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS comments_game_id_idx ON public.comments (game_id);

-- ============================================================
-- DAY 5: Game assets (AI-generated thumbnails — optional)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.game_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  asset_url TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'openai',
  prompt TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.game_assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "game_assets_select_public"
  ON public.game_assets
  FOR SELECT
  USING (true);

CREATE POLICY "game_assets_insert_own"
  ON public.game_assets
  FOR INSERT
  WITH CHECK (
    auth.uid() IN (
      SELECT creator_id FROM public.games WHERE id = game_id
    )
  );

CREATE INDEX IF NOT EXISTS game_assets_game_id_idx ON public.game_assets (game_id);

