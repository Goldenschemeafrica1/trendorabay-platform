-- Widen listings.image_url to LONGTEXT so base64 image uploads don't overflow TEXT (64KB)
ALTER TABLE listings MODIFY COLUMN image_url LONGTEXT;
