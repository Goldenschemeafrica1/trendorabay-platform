-- Add WhatsApp, location, and cover image columns to stores
ALTER TABLE stores
ADD COLUMN IF NOT EXISTS whatsapp VARCHAR(50) NULL,
ADD COLUMN IF NOT EXISTS location VARCHAR(255) NULL,
ADD COLUMN IF NOT EXISTS cover_url LONGTEXT NULL;
