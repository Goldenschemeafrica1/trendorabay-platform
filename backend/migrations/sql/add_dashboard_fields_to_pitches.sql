-- Add dashboard fields to pitch_submissions:
-- link pitches to users and add fields shown in the dashboard pitch cards
ALTER TABLE pitch_submissions
  ADD COLUMN IF NOT EXISTS user_id INT NULL AFTER id,
  ADD COLUMN IF NOT EXISTS word_count VARCHAR(50) NULL,
  ADD COLUMN IF NOT EXISTS timeline VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS editor_feedback TEXT NULL,
  ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMP NULL;
