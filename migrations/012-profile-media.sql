-- Profile Media Enhancement Migration
-- Add banner, background, and music support to users

-- Add profile media columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS banner_url VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS background_url VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS music_url VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS vibe_signals_count INT DEFAULT 0;
