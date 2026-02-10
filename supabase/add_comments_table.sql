-- =============================================
-- COMMENTS TABLE: For videos and images
-- Run this in Supabase SQL Editor
-- =============================================

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
    image_id UUID REFERENCES images(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Ensure comment is for either a video or an image, not both
    CONSTRAINT comment_target CHECK (
        (video_id IS NOT NULL AND image_id IS NULL) OR
        (video_id IS NULL AND image_id IS NOT NULL)
    )
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_comments_video_id ON comments(video_id);
CREATE INDEX IF NOT EXISTS idx_comments_image_id ON comments(image_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON comments(created_at DESC);

-- Enable RLS
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read comments
CREATE POLICY "Anyone can view comments"
ON comments FOR SELECT
USING (true);

-- Policy: Authenticated users can create comments
CREATE POLICY "Authenticated users can create comments"
ON comments FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own comments
CREATE POLICY "Users can update own comments"
ON comments FOR UPDATE
USING (auth.uid() = user_id);

-- Policy: Users can delete their own comments, admins can delete any
CREATE POLICY "Users can delete own comments"
ON comments FOR DELETE
USING (
    auth.uid() = user_id
    OR EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.is_admin = true
    )
);

-- Create function to get comment with user info
CREATE OR REPLACE FUNCTION get_comments_with_user(
    p_video_id UUID DEFAULT NULL,
    p_image_id UUID DEFAULT NULL
)
RETURNS TABLE (
    id UUID,
    content TEXT,
    created_at TIMESTAMP WITH TIME ZONE,
    user_id UUID,
    user_email TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT
        c.id,
        c.content,
        c.created_at,
        c.user_id,
        u.email::TEXT as user_email
    FROM comments c
    JOIN auth.users u ON c.user_id = u.id
    WHERE
        (p_video_id IS NOT NULL AND c.video_id = p_video_id)
        OR (p_image_id IS NOT NULL AND c.image_id = p_image_id)
    ORDER BY c.created_at DESC;
END;
$$;

SELECT 'Comments table created successfully' as status;
