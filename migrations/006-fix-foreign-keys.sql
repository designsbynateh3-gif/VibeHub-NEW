-- =============================================
-- VIBEHUB FOREIGN KEY FIX
-- =============================================
-- Run in Supabase SQL Editor
-- =============================================

-- Step 1: Disable RLS on posts table
ALTER TABLE posts DISABLE ROW LEVEL SECURITY;

-- Step 2: Disable RLS on comments table  
ALTER TABLE comments DISABLE ROW LEVEL SECURITY;

-- Step 3: Convert user_id from TEXT to UUID
ALTER TABLE posts ALTER COLUMN user_id TYPE UUID USING user_id::uuid;
ALTER TABLE comments ALTER COLUMN user_id TYPE UUID USING user_id::uuid;

-- Step 4: Add foreign key relationships
ALTER TABLE posts ADD CONSTRAINT posts_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE comments ADD CONSTRAINT comments_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE comments ADD CONSTRAINT comments_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE;

-- Step 5: Re-enable RLS
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Step 6: Recreate policies
CREATE POLICY "Posts are viewable by everyone" ON posts FOR SELECT USING (true);
CREATE POLICY "Anyone can create posts" ON posts FOR INSERT WITH CHECK (true);
CREATE POLICY "Owners can update posts" ON posts FOR UPDATE USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE users.id = posts.user_id AND users.role = 'admin'));
CREATE POLICY "Owners can delete posts" ON posts FOR DELETE USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE users.id = posts.user_id AND users.role = 'admin'));

CREATE POLICY "Comments are viewable by everyone" ON comments FOR SELECT USING (true);
CREATE POLICY "Anyone can create comments" ON comments FOR INSERT WITH CHECK (true);
CREATE POLICY "Owners can update comments" ON comments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Owners can delete comments" ON comments FOR DELETE USING (auth.uid() = user_id);

-- Step 7: Refresh schema cache
NOTIFY pgrst, 'reload schema';

SELECT 'Done!' as status;
