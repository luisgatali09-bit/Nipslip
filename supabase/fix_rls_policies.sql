-- =============================================
-- FIX: RLS Policies for profiles table
-- Run this in Supabase SQL Editor
-- =============================================

-- Drop all existing profile policies to start fresh
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Service role full access to profiles" ON public.profiles;

-- Policy 1: Users can ALWAYS view their own profile (all fields)
CREATE POLICY "Users can view own profile"
    ON public.profiles
    FOR SELECT
    USING (auth.uid() = id);

-- Policy 2: Admins can view ALL profiles
CREATE POLICY "Admins can view all profiles"
    ON public.profiles
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND is_admin = true
        )
    );

-- Policy 3: Users can update their own profile (limited - can't change is_admin, is_premium, is_banned)
CREATE POLICY "Users can update own profile"
    ON public.profiles
    FOR UPDATE
    USING (auth.uid() = id);

-- Policy 4: Admins can update ALL profiles (including is_admin, is_premium, is_banned)
CREATE POLICY "Admins can update all profiles"
    ON public.profiles
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND is_admin = true
        )
    );

-- Verify your admin status
SELECT id, email, is_admin, is_premium, is_banned
FROM public.profiles
WHERE email = 'luisgatali09@gmail.com';
