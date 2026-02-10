-- =============================================
-- COMPLETE RLS FIX: Videos + Profiles
-- Run this in Supabase SQL Editor
-- This fixes infinite loading issues
-- =============================================

-- =============================================
-- STEP 1: Drop all existing policies
-- =============================================

-- Drop video policies
DROP POLICY IF EXISTS "Videos are publicly viewable" ON public.videos;
DROP POLICY IF EXISTS "Anyone can view videos" ON public.videos;
DROP POLICY IF EXISTS "Public can view videos" ON public.videos;
DROP POLICY IF EXISTS "Authenticated users can view videos" ON public.videos;
DROP POLICY IF EXISTS "Admins can manage videos" ON public.videos;
DROP POLICY IF EXISTS "Admins can insert videos" ON public.videos;
DROP POLICY IF EXISTS "Admins can update videos" ON public.videos;
DROP POLICY IF EXISTS "Admins can delete videos" ON public.videos;

-- Drop profile policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Service role full access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "Enable read access for users" ON public.profiles;
DROP POLICY IF EXISTS "Enable update access for users" ON public.profiles;
DROP POLICY IF EXISTS "Public can view profiles" ON public.profiles;

-- =============================================
-- STEP 2: Create helper functions (SECURITY DEFINER)
-- =============================================

-- Function to check if current user is admin (bypasses RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    -- Return false if not authenticated
    IF auth.uid() IS NULL THEN
        RETURN FALSE;
    END IF;

    -- Check admin status directly
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND is_admin = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- =============================================
-- STEP 3: Enable RLS on tables
-- =============================================

ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- =============================================
-- STEP 4: Create VIDEO policies
-- =============================================

-- Everyone can view all videos (for the grid display)
CREATE POLICY "Anyone can view videos"
    ON public.videos
    FOR SELECT
    USING (true);

-- Only admins can insert videos
CREATE POLICY "Admins can insert videos"
    ON public.videos
    FOR INSERT
    WITH CHECK (public.is_admin());

-- Only admins can update videos
CREATE POLICY "Admins can update videos"
    ON public.videos
    FOR UPDATE
    USING (public.is_admin());

-- Only admins can delete videos
CREATE POLICY "Admins can delete videos"
    ON public.videos
    FOR DELETE
    USING (public.is_admin());

-- =============================================
-- STEP 5: Create PROFILE policies
-- =============================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
    ON public.profiles
    FOR SELECT
    USING (auth.uid() = id);

-- Admins can view all profiles (uses security definer function)
CREATE POLICY "Admins can view all profiles"
    ON public.profiles
    FOR SELECT
    USING (public.is_admin());

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON public.profiles
    FOR UPDATE
    USING (auth.uid() = id);

-- Admins can update all profiles
CREATE POLICY "Admins can update all profiles"
    ON public.profiles
    FOR UPDATE
    USING (public.is_admin());

-- Allow insert for new user registration (handled by auth trigger)
CREATE POLICY "Users can insert own profile"
    ON public.profiles
    FOR INSERT
    WITH CHECK (auth.uid() = id);

-- =============================================
-- STEP 6: Verify setup
-- =============================================

-- Check videos table
SELECT
    'Videos' as table_name,
    COUNT(*) as total_count
FROM public.videos;

-- Check profiles table
SELECT
    'Profiles' as table_name,
    COUNT(*) as total_count
FROM public.profiles;

-- List all policies
SELECT
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies
WHERE tablename IN ('videos', 'profiles')
ORDER BY tablename, policyname;
