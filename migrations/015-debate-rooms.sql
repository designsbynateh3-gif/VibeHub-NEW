-- Debate Rooms Migration
-- Structured discussion threads with opposing sides

-- Create debate rooms table
CREATE TABLE IF NOT EXISTS debate_rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    side_a_label TEXT DEFAULT 'Side A',
    side_b_label TEXT DEFAULT 'Side B',
    created_by UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    closes_at TIMESTAMPTZ
);

-- Create debate participants table to track which side users choose
CREATE TABLE IF NOT EXISTS debate_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    debate_id UUID REFERENCES debate_rooms(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    side TEXT CHECK (side IN ('a', 'b')),
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(debate_id, user_id)
);

-- Modify comments table to support debate context
-- Add side column to comments for debate-specific threading
ALTER TABLE comments ADD COLUMN IF NOT EXISTS debate_side TEXT CHECK (debate_side IN ('a', 'b'));
ALTER TABLE comments ADD COLUMN IF NOT EXISTS is_debate_comment BOOLEAN DEFAULT false;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_debate_rooms_post_id ON debate_rooms(post_id);
CREATE INDEX IF NOT EXISTS idx_debate_rooms_created_by ON debate_rooms(created_by);
CREATE INDEX IF NOT EXISTS idx_debate_participants_debate_id ON debate_participants(debate_id);
CREATE INDEX IF NOT EXISTS idx_debate_participants_user_id ON debate_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_debate_side ON comments(debate_side) WHERE is_debate_comment = true;

-- Function to get debate stats
CREATE OR REPLACE FUNCTION get_debate_stats(debate_uuid UUID)
RETURNS TABLE (
    side_a_count BIGINT,
    side_b_count BIGINT,
    total_participants BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) FILTER (WHERE side = 'a') as side_a_count,
        COUNT(*) FILTER (WHERE side = 'b') as side_b_count,
        COUNT(*) as total_participants
    FROM debate_participants
    WHERE debate_id = debate_uuid;
END;
$$ LANGUAGE plpgsql;
