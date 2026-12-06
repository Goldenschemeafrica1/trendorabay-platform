-- Widen stores.logo_url to LONGTEXT for the same base64 upload fallback reason
ALTER TABLE stores MODIFY COLUMN logo_url LONGTEXT;
