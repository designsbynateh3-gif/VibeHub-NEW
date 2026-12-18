-- Migration 018: Debate Comment Votes
-- Adds voting on debate arguments (upvote/downvote)

-- Create debate_comment_votes table
CREATE TABLE IF NOT EXISTS debate_comment_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    comment_id UUID REFERENCES comments(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    vote SMALLINT CHECK (vote IN (1, -1)) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(comment_id, user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_debate_comment_votes_comment_id ON debate_comment_votes(comment_id);
CREATE INDEX IF NOT EXISTS idx_debate_comment_votes_user_id ON debate_comment_votes(user_id);

-- RLS: Enable
ALTER TABLE debate_comment_votes ENABLE ROW LEVEL SECURITY;

-- RLS: Anyone can read votes
CREATE POLICY "Anyone can read debate comment votes"
    ON debate_comment_votes FOR SELECT
    USING (true);

-- RLS: Authenticated users can insert their own votes
CREATE POLICY "Users can insert their own votes"
    ON debate_comment_votes FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- RLS: Users can update their own votes
CREATE POLICY "Users can update their own votes"
    ON debate_comment_votes FOR UPDATE
    USING (auth.uid() = user_id);

-- RLS: Users can delete their own votes
CREATE POLICY "Users can delete their own votes"
    ON debate_comment_votes FOR DELETE
    USING (auth.uid() = user_id);

-- Note: Vote aggregation is done client-side via direct query on debate_comment_votes
-- using an IN clause on comment IDs. The comments table has no debate_id column,
-- so filtering votes by debate requires first fetching the relevant comment IDs.
