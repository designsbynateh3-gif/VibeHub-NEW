-- Friends System Migration
-- Add friends table for friend requests and relationships

-- Drop existing friends table if it exists (for clean setup)
DROP TABLE IF EXISTS friends CASCADE;

-- Create friends table
CREATE TABLE friends (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    friend_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, friend_id)
);

-- Create index for faster queries
CREATE INDEX idx_friends_user_id ON friends(user_id);
CREATE INDEX idx_friends_friend_id ON friends(friend_id);
CREATE INDEX idx_friends_status ON friends(status);

-- Enable RLS
ALTER TABLE friends ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own friends and pending requests
CREATE POLICY "Users can read their friends"
    ON friends FOR SELECT
    USING (user_id = auth.uid() OR friend_id = auth.uid());

-- Allow users to create friend requests
CREATE POLICY "Users can create friends"
    ON friends FOR INSERT
    WITH CHECK (user_id = auth.uid());

-- Allow users to update their own friend relationships
CREATE POLICY "Users can update their friends"
    ON friends FOR UPDATE
    USING (user_id = auth.uid() OR friend_id = auth.uid());

-- Allow users to delete their own friend relationships
CREATE POLICY "Users can delete their friends"
    ON friends FOR DELETE
    USING (user_id = auth.uid() OR friend_id = auth.uid());

-- Add top_eight column to users table for Top Eight feature
ALTER TABLE users ADD COLUMN IF NOT EXISTS top_eight UUID[] DEFAULT '{}';

-- Create trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_friends_updated_at ON friends;
CREATE TRIGGER update_friends_updated_at
    BEFORE UPDATE ON friends
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
