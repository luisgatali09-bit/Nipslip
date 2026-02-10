-- =============================================
-- FIX: RLS Policies - Avoid infinite recursion
-- Run this in Supabase SQL Editor
-- =============================================

-- Drop all existing profile policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Service role full access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "Enable read access for users" ON public.profiles;
DROP POLICY IF EXISTS "Enable update access for users" ON public.profiles;

-- Create a security definer function to check admin status (avoids recursion)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND is_admin = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Policy: Users can view their own profile OR admins can view all
CREATE POLICY "Users can view own profile"
    ON public.profiles
    FOR SELECT
    USING (
        auth.uid() = id
        OR
        public.is_admin()
    );

-- Policy: Users can update their own profile OR admins can update all
CREATE POLICY "Users can update own profile"
    ON public.profiles
    FOR UPDATE
    USING (
        auth.uid() = id
        OR
        public.is_admin()
    );

-- Grant execute on the function
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- Verify your admin status (run this separately to check)
-- SELECT email, is_admin FROM public.profiles WHERE email = 'luisgatali09@gmail.com';
