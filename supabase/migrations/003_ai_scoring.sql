-- AI scoring media buckets + user_answers columns.
-- Do not auto-apply from the app. Run manually after reviewing.

-- Storage buckets for recorded audio and drawings
INSERT INTO storage.buckets (id, name, public)
VALUES ('assessment-audio', 'assessment-audio', false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('assessment-drawings', 'assessment-drawings', false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('assessment-photos', 'assessment-photos', false)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: same per-user-folder pattern as profile-images
CREATE POLICY "Users can upload own assessment audio"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'assessment-audio' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can read own assessment audio"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'assessment-audio' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete own assessment audio"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'assessment-audio' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload own assessment drawings"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'assessment-drawings' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can read own assessment drawings"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'assessment-drawings' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete own assessment drawings"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'assessment-drawings' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload own assessment photos"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'assessment-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can read own assessment photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'assessment-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete own assessment photos"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'assessment-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Extend user_answers to carry AI-scored responses
ALTER TABLE public.user_answers
  ADD COLUMN IF NOT EXISTS response_type TEXT NOT NULL DEFAULT 'choice'
    CHECK (response_type IN ('choice', 'voice', 'drawing', 'numeric', 'text')),
  ADD COLUMN IF NOT EXISTS media_url TEXT,
  ADD COLUMN IF NOT EXISTS transcribed_text TEXT,
  ADD COLUMN IF NOT EXISTS ai_score NUMERIC,
  ADD COLUMN IF NOT EXISTS ai_max_score NUMERIC,
  ADD COLUMN IF NOT EXISTS ai_feedback JSONB;
