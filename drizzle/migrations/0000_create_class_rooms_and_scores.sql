CREATE TABLE public.class_rooms (
  code text PRIMARY KEY CHECK (code ~ '^[A-Z0-9]{6}$'),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 40),
  challenge_topic text CHECK (challenge_topic IS NULL OR char_length(challenge_topic) <= 160),
  challenge_mode text CHECK (challenge_mode IS NULL OR challenge_mode IN ('doi-thuong','bai-hoc')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.class_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code text NOT NULL REFERENCES public.class_rooms(code) ON DELETE CASCADE,
  player_name text NOT NULL CHECK (char_length(player_name) BETWEEN 1 AND 24),
  character_id text NOT NULL DEFAULT 'knight',
  title text NOT NULL DEFAULT '',
  stars integer NOT NULL DEFAULT 0,
  games integer NOT NULL DEFAULT 0,
  score_total integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (room_code, player_name)
);
CREATE INDEX class_scores_room_stars_idx ON public.class_scores (room_code, stars DESC);
GRANT SELECT ON public.class_rooms, public.class_scores TO anon, authenticated;
GRANT ALL ON public.class_rooms, public.class_scores TO service_role;
ALTER TABLE public.class_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read class rooms" ON public.class_rooms FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can read class scores" ON public.class_scores FOR SELECT TO anon, authenticated USING (true);

CREATE FUNCTION public.record_class_score(p_room text, p_name text, p_character text, p_title text, p_stars integer, p_score integer)
RETURNS void LANGUAGE sql SET search_path = public AS $$
  INSERT INTO public.class_scores (room_code, player_name, character_id, title, stars, games, score_total)
  VALUES (p_room, p_name, p_character, p_title, p_stars, 1, p_score)
  ON CONFLICT (room_code, player_name) DO UPDATE
    SET character_id = EXCLUDED.character_id, title = EXCLUDED.title,
        stars = public.class_scores.stars + EXCLUDED.stars,
        games = public.class_scores.games + 1,
        score_total = public.class_scores.score_total + EXCLUDED.score_total,
        updated_at = now();
$$;
REVOKE EXECUTE ON FUNCTION public.record_class_score(text, text, text, text, integer, integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_class_score(text, text, text, text, integer, integer) TO service_role;