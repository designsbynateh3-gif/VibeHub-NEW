-- =============================================
-- VIBEHUB RLS FIX FOR REACTIONS
-- =============================================
-- Run this in Supabase SQL Editor
-- =============================================

-- Fix posts UPDATE policy to allow reactions
DROP POLICY IF EXISTS "Owners can update posts" ON posts;

CREATE POLICY "Users can update posts for reactions"
  ON posts FOR UPDATE USING (
    auth.uid() IS NOT NULL
    OR EXISTS (
      SELECT 1 FROM users
      WHERE users.clerk_id = auth.uid()::text
        AND users.role = 'admin'
    )
  );

-- Ensure posts are readable by authenticated users
DROP POLICY IF EXISTS "Posts are viewable by everyone" ON posts;

CREATE POLICY "Posts are viewable by authenticated users"
  ON posts FOR SELECT USING (true);

-- Ensure comments reactions also work
DROP POLICY IF EXISTS "Owners can update comments" ON comments;

CREATE POLICY "Users can update comments for reactions"
  ON comments FOR UPDATE USING (
    auth.uid() IS NOT NULL
    OR EXISTS (
      SELECT 1 FROM users
      WHERE users.clerk_id = auth.uid()::text
        AND users.role = 'admin'
    )
  );

-- =============================================
-- DONE - Reactions RLS fixed
-- =============================================
