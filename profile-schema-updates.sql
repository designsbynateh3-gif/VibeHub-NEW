-- ============================================
-- VIBEHUB PROFILE SYSTEM - DATABASE UPDATES
-- Dual-View Profile Architecture
-- ============================================

-- ============================================
-- USER VIBE LIKES TABLE
-- Track "I Like Your Vibe" interactions
-- ============================================
CREATE TABLE IF NOT EXISTS user_vibe_likes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    liked_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, liked_user_id)
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_vibe_likes_user ON user_vibe_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_vibe_likes_liked_user ON user_vibe_likes(liked_user_id);

-- ============================================
-- ADD VIBE_LIKES_COUNT TO USERS
-- ============================================
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'vibe_likes_count') THEN
        ALTER TABLE users ADD COLUMN vibe_likes_count INTEGER DEFAULT 0;
    END IF;
END $$;

-- ============================================
-- FUNCTION: UPDATE VIBE LIKES COUNT
-- Auto-increment/decrement counter
-- ============================================
CREATE OR REPLACE FUNCTION update_vibe_likes_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE users SET vibe_likes_count = vibe_likes_count + 1 WHERE id = NEW.liked_user_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE users SET vibe_likes_count = GREATEST(vibe_likes_count - 1, 0) WHERE id = OLD.liked_user_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger for vibe likes
DROP TRIGGER IF EXISTS trigger_update_vibe_likes ON user_vibe_likes;
CREATE TRIGGER trigger_update_vibe_likes
    AFTER INSERT OR DELETE ON user_vibe_likes
    FOR EACH ROW
    EXECUTE FUNCTION update_vibe_likes_count();

-- ============================================
-- FUNCTION: GET TOP 2 USER VIBES
-- Returns user's top 2 reaction types
-- ============================================
CREATE OR REPLACE FUNCTION get_user_top_vibes(user_uuid UUID)
RETURNS TABLE (
    vibe_type VARCHAR(20),
    vibe_count BIGINT,
    rank INTEGER
) AS $$
BEGIN
    RETURN QUERY
    WITH reaction_totals AS (
        SELECT 
            UNNEST(ARRAY['like', 'dislike', 'gross', 'heat', 'cold', 'wild', 'mindblown', 'respect', 'relate', 'cap', 'laugh', 'admire']) as r_type,
            COALESCE(SUM(CASE WHEN reaction_type = UNNEST(ARRAY['like', 'dislike', 'gross', 'heat', 'cold', 'wild', 'mindblown', 'respect', 'relate', 'cap', 'laugh', 'admire']) THEN 1 ELSE 0 END), 0) as total
        FROM post_reactions pr
        JOIN posts p ON pr.post_id = p.id
        WHERE p.user_id = user_uuid
        AND pr.created_at > NOW() - INTERVAL '30 days'
    )
    SELECT 
        r_type as vibe_type,
        total as vibe_count,
        ROW_NUMBER() OVER (ORDER BY total DESC) as rank
    FROM reaction_totals
    WHERE total > 0
    ORDER BY total DESC
    LIMIT 2;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- ENABLE REALTIME FOR VIBE LIKES
-- ============================================
ALTER TABLE user_vibe_likes REPLICA IDENTITY FULL;

-- ============================================
-- RLS POLICIES FOR VIBE LIKES
-- ============================================
ALTER TABLE user_vibe_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view who liked their vibe"
ON user_vibe_likes FOR SELECT
USING (liked_user_id = auth.uid() OR user_id = auth.uid());

CREATE POLICY "Users can add their own vibe likes"
ON user_vibe_likes FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can remove their own vibe likes"
ON user_vibe_likes FOR DELETE
USING (user_id = auth.uid());

-- ============================================
-- END OF SCHEMA UPDATES
-- ============================================
