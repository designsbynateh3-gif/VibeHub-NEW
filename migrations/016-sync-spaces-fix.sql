-- =============================================
-- SYNC SPACES SCHEMA FIX FOR ROOM CREATION
-- =============================================
-- Fixes schema mismatches preventing sync room creation
-- =============================================

-- First, let's check if the table exists and backup current data if needed
DO $$
BEGIN
    -- Add max_participants column if it doesn't exist (rename max_users)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'sync_spaces' AND column_name = 'max_participants') THEN
        
        -- If max_users exists, rename it to max_participants
        IF EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'sync_spaces' AND column_name = 'max_users') THEN
            ALTER TABLE sync_spaces RENAME COLUMN max_users TO max_participants;
        ELSE
            -- Create max_participants column with default value
            ALTER TABLE sync_spaces ADD COLUMN max_participants INT DEFAULT 125;
        END IF;
    END IF;
    
    -- Add privacy column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'sync_spaces' AND column_name = 'privacy') THEN
        ALTER TABLE sync_spaces ADD COLUMN privacy TEXT DEFAULT 'public';
    END IF;
    
    -- Update expires_at to allow 48-hour expiry (remove auto-generation or update to 48 hours)
    -- We'll modify the column to not be GENERATED ALWAYS so we can set custom expiry times
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'sync_spaces' AND column_name = 'expires_at' 
               AND is_generated = 'ALWAYS') THEN
        
        -- Drop the generated column and recreate it as a regular timestamp
        ALTER TABLE sync_spaces ALTER COLUMN expires_at DROP EXPRESSION IF EXISTS;
        -- Set default to 48 hours from creation for new records
        ALTER TABLE sync_spaces ALTER COLUMN expires_at SET DEFAULT (NOW() + INTERVAL '48 hours');
    END IF;
    
    -- Rename creator_id to owner_id for consistency with code (or vice versa)
    -- Let's check what the code expects and align with that
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'sync_spaces' AND column_name = 'creator_id') THEN
        -- Code uses ownerId, so let's add owner_id column and migrate data
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name = 'sync_spaces' AND column_name = 'owner_id') THEN
            ALTER TABLE sync_spaces ADD COLUMN owner_id UUID;
            -- Copy existing creator_id values to owner_id (no default that references another column)
        END IF;
    END IF;
    
    -- Also ensure creator_clerk_id and creator_username exist for the SELECT query
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'sync_spaces' AND column_name = 'creator_clerk_id') THEN
        ALTER TABLE sync_spaces ADD COLUMN creator_clerk_id TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'sync_spaces' AND column_name = 'creator_username') THEN
        ALTER TABLE sync_spaces ADD COLUMN creator_username TEXT;
    END IF;
    
END $$;

-- Update any existing records to have proper values
UPDATE sync_spaces 
SET max_participants = COALESCE(max_participants, 125),
    privacy = COALESCE(privacy, 'public'),
    expires_at = COALESCE(expires_at, NOW() + INTERVAL '48 hours'),
    owner_id = COALESCE(owner_id, creator_id)
WHERE max_participants IS NULL OR privacy IS NULL OR expires_at IS NULL OR owner_id IS NULL;

-- Recreate indexes for better performance
DROP INDEX IF EXISTS idx_sync_spaces_active;
CREATE INDEX IF NOT EXISTS idx_sync_spaces_active ON sync_spaces(is_active, expires_at);

-- Update table comment
COMMENT ON TABLE sync_spaces IS 'Live chat rooms that last 48 hours with max 125 participants';

-- =============================================
-- END OF FIX
-- =============================================
SELECT 'Sync spaces schema fixed successfully!' as status;