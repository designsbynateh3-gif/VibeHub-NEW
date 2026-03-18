-- ============================================
-- VIBEHUB VIBE ROOMS - DATABASE EXTENSIONS
-- Efficient Implementation
-- ============================================

-- ============================================
-- EXTEND CHANNELS TABLE (Vibe Rooms)
-- ============================================

-- Add vibe room specific fields to existing channels table
ALTER TABLE channels 
ADD COLUMN IF NOT EXISTS vibe_tags TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN IF NOT EXISTS cover_image_url TEXT,
ADD COLUMN IF NOT EXISTS is_private BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS rules TEXT,
ADD COLUMN IF NOT EXISTS member_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS active_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS energy_score INTEGER DEFAULT 0;

-- Create index for efficient queries
CREATE INDEX IF NOT EXISTS idx_channels_vibe_tags ON channels USING GIN(vibe_tags);
CREATE INDEX IF NOT EXISTS idx_channels_is_private ON channels(is_private);
CREATE INDEX IF NOT EXISTS idx_channels_energy ON channels(energy_score DESC);

-- ============================================
-- EXTEND COMMUNITY MEMBERS TABLE
-- ============================================

-- Add reputation and enhanced roles
ALTER TABLE community_members
ADD COLUMN IF NOT EXISTS reputation_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'new' CHECK (role IN ('owner', 'moderator', 'core', 'new'));

-- Create index for reputation lookups
CREATE INDEX IF NOT EXISTS idx_community_members_reputation ON community_members(reputation_score DESC);
CREATE INDEX IF NOT EXISTS idx_community_members_role ON community_members(role);

-- ============================================
-- NEW TABLE: VIBE ROOM CHAT
-- ============================================
CREATE TABLE IF NOT EXISTS vibe_room_chat (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    room_id UUID REFERENCES channels(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for efficient chat queries
CREATE INDEX IF NOT EXISTS idx_vibe_room_chat_room ON vibe_room_chat(room_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_vibe_room_chat_user ON vibe_room_chat(user_id);

-- Enable RLS
ALTER TABLE vibe_room_chat ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view chat in public rooms"
ON vibe_room_chat FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM channels c
        WHERE c.id = vibe_room_chat.room_id
        AND c.is_private = FALSE
    )
);

CREATE POLICY "Members can view chat in private rooms"
ON vibe_room_chat FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM community_members cm
        WHERE cm.community_id = vibe_room_chat.room_id
        AND cm.user_id = auth.uid()
    )
);

CREATE POLICY "Members can post in rooms"
ON vibe_room_chat FOR INSERT
WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
        SELECT 1 FROM community_members cm
        WHERE cm.community_id = vibe_room_chat.room_id
        AND cm.user_id = auth.uid()
    )
);

-- ============================================
-- NEW TABLE: ROOM ACTIVITY TRACKING
-- ============================================
CREATE TABLE IF NOT EXISTS vibe_room_activity (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    room_id UUID REFERENCES channels(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    last_active TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(room_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_vibe_room_activity_room ON vibe_room_activity(room_id, last_active DESC);
CREATE INDEX IF NOT EXISTS idx_vibe_room_activity_user ON vibe_room_activity(user_id);

-- Enable RLS
ALTER TABLE vibe_room_activity ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can track their own activity"
ON vibe_room_activity FOR ALL
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- ============================================
-- NEW TABLE: VIBE ROOM MEDIA
-- ============================================
CREATE TABLE IF NOT EXISTS vibe_room_media (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    room_id UUID REFERENCES channels(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title TEXT,
    media_url TEXT NOT NULL,
    media_type VARCHAR(20) CHECK (media_type IN ('video', 'audio', 'image')),
    embed_url TEXT,
    vote_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vibe_room_media_room ON vibe_room_media(room_id, vote_count DESC);

-- Enable RLS
ALTER TABLE vibe_room_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view media in public rooms"
ON vibe_room_media FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM channels c
        WHERE c.id = vibe_room_media.room_id
        AND c.is_private = FALSE
    )
);

CREATE POLICY "Members can view media in private rooms"
ON vibe_room_media FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM community_members cm
        WHERE cm.community_id = vibe_room_media.room_id
        AND cm.user_id = auth.uid()
    )
);

CREATE POLICY "Members can add media"
ON vibe_room_media FOR INSERT
WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
        SELECT 1 FROM community_members cm
        WHERE cm.community_id = vibe_room_media.room_id
        AND cm.user_id = auth.uid()
    )
);

-- ============================================
-- FUNCTION: UPDATE MEMBER COUNT
-- ============================================
CREATE OR REPLACE FUNCTION update_room_member_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE channels SET member_count = member_count + 1 WHERE id = NEW.community_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE channels SET member_count = GREATEST(member_count - 1, 0) WHERE id = OLD.community_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_member_count ON community_members;
CREATE TRIGGER trigger_update_member_count
    AFTER INSERT OR DELETE ON community_members
    FOR EACH ROW
    EXECUTE FUNCTION update_room_member_count();

-- ============================================
-- FUNCTION: CALCULATE POST ENERGY
-- ============================================
CREATE OR REPLACE FUNCTION calculate_post_energy(post_id UUID)
RETURNS INTEGER AS $$
DECLARE
    reaction_points INTEGER;
    comment_points INTEGER;
    age_hours INTEGER;
    total_energy INTEGER;
BEGIN
    -- Count reactions (weighted by type)
    SELECT COALESCE(SUM(
        CASE reaction_type
            WHEN 'heat' THEN 15
            WHEN 'wild' THEN 12
            WHEN 'mindblown' THEN 10
            WHEN 'respect' THEN 8
            WHEN 'admire' THEN 7
            WHEN 'relate' THEN 6
            WHEN 'laugh' THEN 5
            WHEN 'like' THEN 3
            ELSE 1
        END
    ), 0) INTO reaction_points
    FROM post_reactions
    WHERE post_id = $1;
    
    -- Count comments
    SELECT COUNT(*) * 5 INTO comment_points
    FROM comments
    WHERE post_id = $1;
    
    -- Calculate age penalty
    SELECT EXTRACT(EPOCH FROM (NOW() - created_at)) / 3600 INTO age_hours
    FROM posts
    WHERE id = $1;
    
    -- Total energy (reactions + comments - age penalty)
    total_energy := reaction_points + comment_points - (age_hours * 2);
    
    RETURN GREATEST(total_energy, 0);
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- FUNCTION: UPDATE ROOM ENERGY
-- ============================================
CREATE OR REPLACE FUNCTION update_room_energy(room_uuid UUID)
RETURNS VOID AS $$
DECLARE
    total_energy INTEGER;
BEGIN
    SELECT COALESCE(SUM(calculate_post_energy(cp.id)), 0) INTO total_energy
    FROM community_posts cp
    WHERE cp.community_id = room_uuid
    AND cp.created_at > NOW() - INTERVAL '7 days';
    
    UPDATE channels SET energy_score = total_energy WHERE id = room_uuid;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- FUNCTION: UPDATE USER REPUTATION
-- ============================================
CREATE OR REPLACE FUNCTION update_user_reputation(user_uuid UUID, room_uuid UUID)
RETURNS VOID AS $$
DECLARE
    new_score INTEGER;
BEGIN
    -- Calculate reputation: (posts × 10) + (reactions × 5) + (comments × 3)
    SELECT 
        (COALESCE(post_count, 0) * 10) + 
        (COALESCE(reaction_count, 0) * 5) + 
        (COALESCE(comment_count, 0) * 3)
    INTO new_score
    FROM (
        SELECT 
            (SELECT COUNT(*) FROM community_posts WHERE user_id = user_uuid AND community_id = room_uuid) as post_count,
            (SELECT COUNT(*) FROM post_reactions pr JOIN community_posts cp ON pr.post_id = cp.id WHERE cp.user_id = user_uuid AND cp.community_id = room_uuid) as reaction_count,
            (SELECT COUNT(*) FROM comments c JOIN community_posts cp ON c.post_id = cp.id WHERE c.user_id = user_uuid AND cp.community_id = room_uuid) as comment_count
    ) stats;
    
    UPDATE community_members 
    SET reputation_score = new_score
    WHERE user_id = user_uuid AND community_id = room_uuid;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- ENABLE REALTIME FOR CHAT
-- ============================================
ALTER TABLE vibe_room_chat REPLICA IDENTITY FULL;

-- ============================================
-- END OF SCHEMA UPDATES
-- ============================================
