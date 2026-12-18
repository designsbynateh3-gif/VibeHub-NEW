-- =============================================
-- FIX SYNC SPACES SCHEMA
-- =============================================

-- Ensure max_participants exists
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sync_spaces' AND column_name = 'max_participants') THEN
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sync_spaces' AND column_name = 'max_users') THEN
            ALTER TABLE sync_spaces RENAME COLUMN max_users TO max_participants;
        ELSE
            ALTER TABLE sync_spaces ADD COLUMN max_participants INT DEFAULT 125;
        END IF;
    END IF;
END $$;

-- Ensure owner_id exists
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sync_spaces' AND column_name = 'owner_id') THEN
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sync_spaces' AND column_name = 'creator_id') THEN
            ALTER TABLE sync_spaces RENAME COLUMN creator_id TO owner_id;
        ELSE
            ALTER TABLE sync_spaces ADD COLUMN owner_id UUID REFERENCES users(id);
        END IF;
    END IF;
END $$;

-- Ensure expires_at is correct (48 hours)
ALTER TABLE sync_spaces ALTER COLUMN expires_at DROP DEFAULT;
ALTER TABLE sync_spaces ALTER COLUMN expires_at SET DEFAULT (NOW() + INTERVAL '48 hours');

-- Fix table name for messages if needed (the code uses sync_messages but schema has sync_space_messages)
-- Let's create a view or rename the table. Renaming is better for consistency.
DO $$ 
BEGIN 
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'sync_space_messages') AND NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'sync_messages') THEN
        ALTER TABLE sync_space_messages RENAME TO sync_messages;
    END IF;
    
    -- Also rename columns in sync_messages if they don't match ChatService expectations
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sync_messages' AND column_name = 'space_id') THEN
        ALTER TABLE sync_messages RENAME COLUMN space_id TO room_id;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sync_messages' AND column_name = 'user_id') THEN
        ALTER TABLE sync_messages RENAME COLUMN user_id TO sender_id;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sync_messages' AND column_name = 'message') THEN
        ALTER TABLE sync_messages RENAME COLUMN message TO content;
    END IF;
END $$;

-- Fix reactions table too
DO $$ 
BEGIN 
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'sync_space_reactions') AND NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'sync_reactions') THEN
        ALTER TABLE sync_space_reactions RENAME TO sync_reactions;
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sync_reactions' AND column_name = 'space_id') THEN
        ALTER TABLE sync_reactions RENAME COLUMN space_id TO room_id;
    END IF;
END $$;
