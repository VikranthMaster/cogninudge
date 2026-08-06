-- Run in Supabase SQL Editor (Dashboard → SQL → New query)
-- Clears all assessment answers/sessions after ACE-III migration.
-- Also adds missing DELETE policy on sessions_history.

DROP POLICY IF EXISTS "Users can delete own sessions" ON public.sessions_history;

CREATE POLICY "Users can delete own sessions"
  ON public.sessions_history FOR DELETE
  USING (auth.uid() = user_id);

DELETE FROM public.user_answers;
DELETE FROM public.sessions_history;
