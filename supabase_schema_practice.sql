-- ZENORA Practice Center Adaptive State & Session History Schema
CREATE TABLE IF NOT EXISTS public.user_practice_state (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  adaptive_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  session_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  exam_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  vocab_mastery JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_practice_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own practice state"
  ON public.user_practice_state FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can upsert own practice state"
  ON public.user_practice_state FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own practice state"
  ON public.user_practice_state FOR UPDATE
  USING (auth.uid() = user_id);
