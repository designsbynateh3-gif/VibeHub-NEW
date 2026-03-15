-- Communities Enhancement Migration
-- Add community_members table and community_posts

-- Create community_members table
CREATE TABLE IF NOT EXISTS community_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    community_id UUID REFERENCES channels(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role VARCHAR(20) DEFAULT 'member',
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(community_id, user_id)
);

-- Create community_posts table
CREATE TABLE IF NOT EXISTS community_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    community_id UUID REFERENCES channels(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    content TEXT NOT NULL,
    media_url VARCHAR(500),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    is_pinned BOOLEAN DEFAULT FALSE
);

-- Create indexes
CREATE INDEX idx_community_members_community ON community_members(community_id);
CREATE INDEX idx_community_members_user ON community_members(user_id);
CREATE INDEX idx_community_posts_community ON community_posts(community_id, created_at DESC);
CREATE INDEX idx_community_posts_user ON community_posts(user_id);

-- Enable RLS
ALTER TABLE community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;

-- RLS for community_members
CREATE POLICY "Anyone can view community members"
    ON community_members FOR SELECT USING (true);

CREATE POLICY "Users can join communities"
    ON community_members FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can leave communities"
    ON community_members FOR DELETE USING (user_id = auth.uid());

-- RLS for community_posts
CREATE POLICY "Anyone can view community posts"
    ON community_posts FOR SELECT USING (true);

CREATE POLICY "Members can post in communities"
    ON community_posts FOR INSERT WITH CHECK (
        user_id = auth.uid() AND 
        community_id IN (
            SELECT community_id FROM community_members WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete own posts"
    ON community_posts FOR DELETE USING (user_id = auth.uid());
