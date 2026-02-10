-- =============================================
-- ADD EMBED URL COLUMN: For iframe video embeds
-- Run this in Supabase SQL Editor
-- =============================================

-- Add embed_url column to videos table
ALTER TABLE videos
ADD COLUMN IF NOT EXISTS embed_url TEXT;

-- Add comment explaining the column
COMMENT ON COLUMN videos.embed_url IS 'Optional iframe embed URL for external video sources (YouTube, Vimeo, etc.)';

SELECT 'embed_url column added successfully' as status;
