-- =============================================
-- IMAGES TABLE: Add images support
-- Run this in Supabase SQL Editor
-- =============================================

-- Create images table
CREATE TABLE IF NOT EXISTS public.images (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    url TEXT NOT NULL,
    thumbnail_url TEXT NOT NULL,
    blurred_thumbnail_url TEXT,
    is_premium BOOLEAN DEFAULT false,
    views INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.images ENABLE ROW LEVEL SECURITY;

-- Create policies for images (same as videos)

-- Everyone can view all images
CREATE POLICY "Anyone can view images"
    ON public.images
    FOR SELECT
    USING (true);

-- Only admins can insert images
CREATE POLICY "Admins can insert images"
    ON public.images
    FOR INSERT
    WITH CHECK (public.is_admin());

-- Only admins can update images
CREATE POLICY "Admins can update images"
    ON public.images
    FOR UPDATE
    USING (public.is_admin());

-- Only admins can delete images
CREATE POLICY "Admins can delete images"
    ON public.images
    FOR DELETE
    USING (public.is_admin());

-- Create function for atomic view increment (if not exists)
CREATE OR REPLACE FUNCTION public.increment_image_views(image_id UUID)
RETURNS void AS $$
BEGIN
    UPDATE public.images
    SET views = COALESCE(views, 0) + 1
    WHERE id = image_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.increment_image_views(UUID) TO anon, authenticated;

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION public.handle_images_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_images_updated ON public.images;
CREATE TRIGGER on_images_updated
    BEFORE UPDATE ON public.images
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_images_updated_at();

-- Verify
SELECT 'Images table created successfully' as status;
