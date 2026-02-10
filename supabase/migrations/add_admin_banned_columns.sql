-- =============================================
-- MIGRATION: Add admin and banned columns
-- Run this if you already have the original schema
-- =============================================

-- Add new columns to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE NOT NULL,
ADD COLUMN IF NOT EXISTS is_banned BOOLEAN DEFAULT FALSE NOT NULL;

-- Create indexes for the new columns
CREATE INDEX IF NOT EXISTS idx_profiles_is_admin ON public.profiles(is_admin);
CREATE INDEX IF NOT EXISTS idx_profiles_is_banned ON public.profiles(is_banned);

-- Drop existing policies that need to be updated
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can insert videos" ON public.videos;
DROP POLICY IF EXISTS "Admins can update videos" ON public.videos;
DROP POLICY IF EXISTS "Admins can delete videos" ON public.videos;

-- Create admin policies for profiles
CREATE POLICY "Admins can view all profiles"
    ON public.profiles
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND is_admin = true
        )
    );

CREATE POLICY "Admins can update all profiles"
    ON public.profiles
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND is_admin = true
        )
    );

-- Create admin policies for videos
CREATE POLICY "Admins can insert videos"
    ON public.videos
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND is_admin = true
        )
    );

CREATE POLICY "Admins can update videos"
    ON public.videos
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND is_admin = true
        )
    );

CREATE POLICY "Admins can delete videos"
    ON public.videos
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND is_admin = true
        )
    );

-- Update the handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, is_premium, is_admin, is_banned)
    VALUES (NEW.id, NEW.email, FALSE, FALSE, FALSE);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update the get_video_url function to check for banned users
CREATE OR REPLACE FUNCTION public.get_video_url(video_id UUID)
RETURNS TEXT AS $$
DECLARE
    video_record RECORD;
    user_profile RECORD;
BEGIN
    SELECT * INTO video_record FROM public.videos WHERE id = video_id;

    IF NOT FOUND THEN
        RETURN NULL;
    END IF;

    IF NOT video_record.is_premium THEN
        RETURN video_record.url;
    END IF;

    IF auth.uid() IS NULL THEN
        RETURN NULL;
    END IF;

    SELECT * INTO user_profile FROM public.profiles WHERE id = auth.uid();

    IF user_profile.is_banned THEN
        RETURN NULL;
    END IF;

    IF user_profile.is_premium OR user_profile.is_admin THEN
        RETURN video_record.url;
    ELSE
        RETURN NULL;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant additional permissions
GRANT INSERT, UPDATE, DELETE ON public.videos TO authenticated;
