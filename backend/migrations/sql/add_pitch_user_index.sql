-- Index pitch_submissions.user_id for dashboard lookups
ALTER TABLE pitch_submissions
  ADD INDEX IF NOT EXISTS idx_user (user_id);
