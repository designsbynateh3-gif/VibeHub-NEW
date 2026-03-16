-- Vibe Signals Migration
-- "I Like Your Vibe" signal system

DROP TABLE IF EXISTS vibe_signals CASCADE;

CREATE TABLE vibe_signals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    to_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(from_user_id, to_user_id)
);

CREATE INDEX idx_vibe_signals_to_user ON vibe_signals(to_user_id);

ALTER TABLE vibe_signals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view vibe signals"
    ON vibe_signals FOR SELECT USING (true);

CREATE POLICY "Users can send vibe signals"
    ON vibe_signals FOR INSERT WITH CHECK (from_user_id = auth.uid());

CREATE POLICY "Users can delete vibe signals"
    ON vibe_signals FOR DELETE USING (from_user_id = auth.uid());
