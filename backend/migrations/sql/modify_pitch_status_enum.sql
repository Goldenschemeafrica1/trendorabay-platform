-- Extend pitch_submissions status enum for dashboard statuses
ALTER TABLE pitch_submissions
  MODIFY COLUMN status ENUM('draft', 'pending', 'in-review', 'reviewed', 'accepted', 'rejected', 'published') DEFAULT 'pending';
