-- ============================================
-- VIBEHUB DATABASE SCHEMA UPDATES
-- For Enhanced Messaging & Friends System
-- ============================================

-- ============================================
-- CONVERSATIONS TABLE UPDATES
-- ============================================

-- Add type column if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'conversations' AND column_name = 'type') THEN
        ALTER TABLE conversations ADD COLUMN type VARCHAR(20) DEFAULT 'direct' CHECK (type IN ('direct', 'group'));
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'conversations' AND column_name = 'title') THEN
        ALTER TABLE conversations ADD COLUMN title VARCHAR(100);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'conversations' AND column_name = 'description') THEN
        ALTER TABLE conversations ADD COLUMN description TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'conversations' AND column_name = 'created_by') THEN
        ALTER TABLE conversations ADD COLUMN created_by UUID REFERENCES users(id);
    END IF;
END $$;

-- ============================================
-- MESSAGES TABLE UPDATES
-- ============================================

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'messages' AND column_name = 'reply_to') THEN
        ALTER TABLE messages ADD COLUMN reply_to UUID REFERENCES messages(id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'messages' AND column_name = 'media_type') THEN
        ALTER TABLE messages ADD COLUMN media_type VARCHAR(20) CHECK (media_type IN ('image', 'video', 'voice'));
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'messages' AND column_name = 'is_edited') THEN
        ALTER TABLE messages ADD COLUMN is_edited BOOLEAN DEFAULT FALSE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'messages' AND column_name = 'edited_at') THEN
        ALTER TABLE messages ADD COLUMN edited_at TIMESTAMPTZ;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'messages' AND column_name = 'read_by') THEN
        ALTER TABLE messages ADD COLUMN read_by UUID[] DEFAULT ARRAY[]::UUID[];
    END IF;
END $$;

-- ============================================
-- CONVERSATION PARTICIPANTS UPDATES
-- ============================================

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'conversation_participants' AND column_name = 'role') THEN
        ALTER TABLE conversation_participants ADD COLUMN role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('admin', 'member'));
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'conversation_participants' AND column_name = 'last_read_at') THEN
        ALTER TABLE conversation_participants ADD COLUMN last_read_at TIMESTAMPTZ;
    END IF;
END $$;

-- ============================================
-- NEW TABLE: VOICE MESSAGES
-- ============================================

CREATE TABLE IF NOT EXISTS voice_messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    message_id UUID REFERENCES messages(id) ON DELETE CASCADE,
    duration INTEGER NOT NULL, -- Duration in seconds
    file_path TEXT NOT NULL,
    waveform_data JSONB, -- Array of amplitude values for visualization
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_voice_messages_message_id ON voice_messages(message_id);

-- ============================================
-- NEW TABLE: MESSAGE REACTIONS
-- ============================================

CREATE TABLE IF NOT EXISTS message_reactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    message_id UUID REFERENCES messages(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    reaction_type VARCHAR(20) NOT NULL, -- emoji or reaction name
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(message_id, user_id, reaction_type)
);

CREATE INDEX IF NOT EXISTS idx_message_reactions_message_id ON message_reactions(message_id);
CREATE INDEX IF NOT EXISTS idx_message_reactions_user_id ON message_reactions(user_id);

-- ============================================
-- NEW TABLE: USER PRIVACY SETTINGS
-- ============================================

CREATE TABLE IF NOT EXISTS user_privacy_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    
    -- Who can send messages
    who_can_message VARCHAR(20) DEFAULT 'everyone' CHECK (who_can_message IN ('everyone', 'friends_only', 'nobody')),
    
    -- Who can send friend requests
    who_can_friend_request VARCHAR(20) DEFAULT 'everyone' CHECK (who_can_friend_request IN ('everyone', 'friends_of_friends', 'nobody')),
    
    -- Show online status
    show_online_status BOOLEAN DEFAULT TRUE,
    
    -- Show read receipts
    show_read_receipts BOOLEAN DEFAULT TRUE,
    
    -- Show last seen
    show_last_seen BOOLEAN DEFAULT TRUE,
    
    -- Profile visibility
    profile_visibility VARCHAR(20) DEFAULT 'public' CHECK (profile_visibility IN ('public', 'friends_only', 'private')),
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_privacy_settings_user_id ON user_privacy_settings(user_id);

-- Trigger to auto-create privacy settings on user creation
CREATE OR REPLACE FUNCTION create_default_privacy_settings()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO user_privacy_settings (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS create_privacy_settings_on_user_insert ON users;
CREATE TRIGGER create_privacy_settings_on_user_insert
    AFTER INSERT ON users
    FOR EACH ROW
    EXECUTE FUNCTION create_default_privacy_settings();

-- ============================================
-- FRIENDS TABLE UPDATES
-- ============================================

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'friends' AND column_name = 'is_favorite') THEN
        ALTER TABLE friends ADD COLUMN is_favorite BOOLEAN DEFAULT FALSE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'friends' AND column_name = 'last_interaction') THEN
        ALTER TABLE friends ADD COLUMN last_interaction TIMESTAMPTZ;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'friends' AND column_name = 'interaction_count') THEN
        ALTER TABLE friends ADD COLUMN interaction_count INTEGER DEFAULT 0;
    END IF;
END $$;

-- ============================================
-- DATABASE FUNCTIONS
-- ============================================

-- Function to get mutual friends
CREATE OR REPLACE FUNCTION get_mutual_friends(user1_id UUID, user2_id UUID)
RETURNS TABLE (
    id UUID,
    username VARCHAR,
    name VARCHAR,
    avatar_url TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT DISTINCT u.id, u.username, u.name, u.avatar_url
    FROM (
        -- User1's friends
        SELECT CASE 
            WHEN f1.user_id = user1_id THEN f1.friend_id 
            ELSE f1.user_id 
        END as friend_id
        FROM friends f1
        WHERE (f1.user_id = user1_id OR f1.friend_id = user1_id)
        AND f1.status = 'accepted'
    ) u1_friends
    JOIN (
        -- User2's friends
        SELECT CASE 
            WHEN f2.user_id = user2_id THEN f2.friend_id 
            ELSE f2.user_id 
        END as friend_id
        FROM friends f2
        WHERE (f2.user_id = user2_id OR f2.friend_id = user2_id)
        AND f2.status = 'accepted'
    ) u2_friends ON u1_friends.friend_id = u2_friends.friend_id
    JOIN users u ON u.id = u1_friends.friend_id;
END;
$$ LANGUAGE plpgsql;

-- Function to check if user can message another user
CREATE OR REPLACE FUNCTION can_user_message(sender_id UUID, recipient_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    privacy_setting VARCHAR(20);
    are_friends BOOLEAN;
BEGIN
    -- Get recipient's privacy setting
    SELECT who_can_message INTO privacy_setting
    FROM user_privacy_settings
    WHERE user_id = recipient_id;
    
    -- Default to 'everyone' if not set
    IF privacy_setting IS NULL THEN
        privacy_setting := 'everyone';
    END IF;
    
    CASE privacy_setting
        WHEN 'everyone' THEN
            RETURN TRUE;
        WHEN 'nobody' THEN
            RETURN FALSE;
        WHEN 'friends_only' THEN
            -- Check if they are friends
            SELECT EXISTS (
                SELECT 1 FROM friends
                WHERE status = 'accepted'
                AND ((user_id = sender_id AND friend_id = recipient_id)
                     OR (user_id = recipient_id AND friend_id = sender_id))
            ) INTO are_friends;
            RETURN are_friends;
        ELSE
            RETURN TRUE;
    END CASE;
END;
$$ LANGUAGE plpgsql;

-- Function to update last interaction
CREATE OR REPLACE FUNCTION update_friend_interaction(user_id UUID, friend_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE friends
    SET last_interaction = NOW(),
        interaction_count = interaction_count + 1
    WHERE status = 'accepted'
    AND ((friends.user_id = update_friend_interaction.user_id AND friends.friend_id = update_friend_interaction.friend_id)
         OR (friends.user_id = update_friend_interaction.friend_id AND friends.friend_id = update_friend_interaction.user_id));
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- REALTIME SUBSCRIPTIONS
-- ============================================

-- Enable realtime for voice_messages
ALTER TABLE voice_messages REPLICA IDENTITY FULL;

-- Enable realtime for message_reactions
ALTER TABLE message_reactions REPLICA IDENTITY FULL;

-- Enable realtime for user_privacy_settings
ALTER TABLE user_privacy_settings REPLICA IDENTITY FULL;

-- Enable realtime for conversations
ALTER TABLE conversations REPLICA IDENTITY FULL;

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

-- Voice messages RLS
ALTER TABLE voice_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view voice messages in their conversations"
ON voice_messages FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM messages m
        JOIN conversation_participants cp ON m.conversation_id = cp.conversation_id
        WHERE m.id = voice_messages.message_id
        AND cp.user_id = auth.uid()
    )
);

-- Message reactions RLS
ALTER TABLE message_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view reactions in their conversations"
ON message_reactions FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM messages m
        JOIN conversation_participants cp ON m.conversation_id = cp.conversation_id
        WHERE m.id = message_reactions.message_id
        AND cp.user_id = auth.uid()
    )
);

CREATE POLICY "Users can add/remove their own reactions"
ON message_reactions FOR ALL
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Privacy settings RLS
ALTER TABLE user_privacy_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own privacy settings"
ON user_privacy_settings FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can update own privacy settings"
ON user_privacy_settings FOR UPDATE
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can insert own privacy settings"
ON user_privacy_settings FOR INSERT
WITH CHECK (user_id = auth.uid());

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Messages indexes
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id_created_at ON messages(conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_reply_to ON messages(reply_to);

-- Conversations indexes
CREATE INDEX IF NOT EXISTS idx_conversations_type ON conversations(type);
CREATE INDEX IF NOT EXISTS idx_conversations_updated_at ON conversations(updated_at DESC);

-- Conversation participants indexes
CREATE INDEX IF NOT EXISTS idx_conv_participants_user_id ON conversation_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_conv_participants_conversation_id ON conversation_participants(conversation_id);

-- Friends indexes
CREATE INDEX IF NOT EXISTS idx_friends_status ON friends(status);
CREATE INDEX IF NOT EXISTS idx_friends_last_interaction ON friends(last_interaction DESC);
CREATE INDEX IF NOT EXISTS idx_friends_is_favorite ON friends(is_favorite) WHERE is_favorite = TRUE;

-- ============================================
-- STORAGE BUCKET FOR VOICE MESSAGES
-- ============================================

-- Note: Run this in Supabase Dashboard SQL Editor or via API
-- INSERT INTO storage.buckets (id, name, public) VALUES ('message-media', 'message-media', true);

-- ============================================
-- END OF SCHEMA UPDATES
-- ============================================
