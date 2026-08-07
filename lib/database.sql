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

-- Optional: creators can update/delete their own games later
CREATE POLICY "games_update_own"
  ON public.games
  FOR UPDATE
  USING (auth.uid() = creator_id);

CREATE POLICY "games_delete_own"
  ON public.games
  FOR DELETE
  USING (auth.uid() = creator_id);

-- Index for feed ordering
CREATE INDEX IF NOT EXISTS games_created_at_idx ON public.games (created_at DESC);
