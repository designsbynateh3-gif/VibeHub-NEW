-- =============================================
-- FORCE ALL POSTS VISIBLE
-- =============================================
-- Run in Supabase SQL Editor
-- =============================================

-- Drop existing posts policies
DROP POLICY IF EXISTS "Posts are viewable by everyone" ON posts;

-- Create VERY permissive policy - literally everyone can see all posts
CREATE POLICY "all_posts_visible" ON posts 
FOR SELECT USING (true);

-- Also for comments
DROP POLICY IF EXISTS "Comments are viewable by everyone" ON comments;
CREATE POLICY "all_comments_visible" ON comments 
FOR SELECT USING (true);

-- Refresh PostgREST cache
NOTIFY pgrst, 'reload schema';

SELECT 'All posts now visible to everyone!' as status;
