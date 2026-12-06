-- Add website column to users for profile contact info
ALTER TABLE users
ADD COLUMN IF NOT EXISTS website VARCHAR(500) NULL;
