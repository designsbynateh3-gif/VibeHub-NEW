-- =============================================
-- VIBEHUB FOREIGN KEY FIX
-- =============================================
-- Run in Supabase SQL Editor - Step 1
-- =============================================

-- First, completely drop and recreate posts table
DROP TABLE IF EXISTS posts CASCADE;

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  clerk_id TEXT,
  username TEXT,
  user_avatar TEXT,
  text TEXT NOT NULL,
  media_url TEXT DEFAULT '',
  media_type TEXT DEFAULT 'none',
  tags TEXT[] DEFAULT '{}',
  mood TEXT DEFAULT '',
  link_preview JSONB DEFAULT '{"title": "", "description": "", "image": "", "url": ""}',
  likes TEXT[] DEFAULT '{}',
  dislikes TEXT[] DEFAULT '{}',
  reactions JSONB DEFAULT '{"cap": [], "relate": [], "wild": [], "facts": []}',
  comment_count INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  edited_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE
);

-- Add RLS
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Posts are viewable by everyone" ON posts FOR SELECT USING (true);
CREATE POLICY "Anyone can create posts" ON posts FOR INSERT WITH CHECK (true);
CREATE POLICY "Owners can update posts" ON posts FOR UPDATE USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE users.id = posts.user_id AND users.role = 'admin'));
CREATE POLICY "Owners can delete posts" ON posts FOR DELETE USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE users.id = posts.user_id AND users.role = 'admin'));

-- Re-seed posts
INSERT INTO posts (user_id, username, text, tags, created_at) 
SELECT 
  id, username,
  CASE 
    WHEN username = 'skyvibes' THEN 'Just dropped my new photography collection! Every shot is a vibe. 🌈 What do you think?'
    WHEN username = 'djbeatrix' THEN 'Just finished a 3-hour set 🎵 The energy in the room was ELECTRIC. Sometimes music is the only thing that makes sense. ✌️'
    WHEN username = 'neoncat' THEN 'Pro tip: debugging at 3am with lo-fi music hits different. Shipped a feature I''ve been stuck on for weeks. 💻🐱 Flow state is real.'
    WHEN username = 'cosmicray' THEN 'Nobody talks about how humbling space is. One look at the James Webb images and suddenly all my problems feel manageable. ✨🌌'
    WHEN username = 'petalrose' THEN 'Self care is not selfish. Repeat that. 🌹 Taking care of yourself is how you show up for others. Your energy matters.'
    WHEN username = 'hackernova' THEN 'Open source contribution #100 is LIVE! 🎉 Two years ago I was afraid to even open a PR. Consistency is the real flex. #code #OpenSource'
    WHEN username = 'wanderlust' THEN 'Day 3 in Morocco. The medina in Marrakech smells like cumin and rose petals and old stories. Every alley has a secret. ✈️🌍'
    WHEN username = 'sunsetkim' THEN 'Golden hour at 6:42pm was perfect today. No filter. Just light doing what light does. 🌅📸'
    WHEN username = 'the_sage' THEN 'The more I learn, the more I realize how much I dont know. Intellectual humility is a superpower. 🧠'
  END,
  ARRAY['vibes', 'community'],
  NOW() - INTERVAL '1 day' * random() * 7
FROM users WHERE username IN ('skyvibes', 'djbeatrix', 'neoncat', 'cosmicray', 'petalrose', 'hackernova', 'wanderlust', 'sunsetkim', 'the_sage');

-- Refresh cache
NOTIFY pgrst, 'reload schema';

SELECT 'Posts table recreated with FK!' as status;
