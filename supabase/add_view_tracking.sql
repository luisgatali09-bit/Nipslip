-- =============================================
-- VIEW TRACKING: Add atomic view increment
-- Run this in Supabase SQL Editor
-- =============================================

-- Create function for atomic view increment
CREATE OR REPLACE FUNCTION public.increment_video_views(video_id UUID)
RETURNS void AS $$
BEGIN
    UPDATE public.videos
    SET views = COALESCE(views, 0) + 1
    WHERE id = video_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.increment_video_views(UUID) TO anon, authenticated;

-- Reset all video views to 0 (start fresh with real numbers)
UPDATE public.videos SET views = 0;

-- Verify
SELECT id, title, views FROM public.videos;
