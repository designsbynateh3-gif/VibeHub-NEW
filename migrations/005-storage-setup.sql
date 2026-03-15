-- =============================================
-- VIBEHUB STORAGE BUCKET SETUP
-- =============================================
-- Run this in Supabase SQL Editor
-- =============================================

-- Create storage buckets for media
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('post-media', 'post-media', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm']),
    ('comment-media', 'comment-media', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/gif', 'audio/mpeg', 'audio/wav']),
    ('avatars', 'avatars', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/gif'])
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies
-- Post media: Public read, authenticated create
CREATE POLICY "Public read access to post-media"
ON storage.objects FOR SELECT
USING ( bucket_id = 'post-media' );

CREATE POLICY "Authenticated users can upload post media"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'post-media' AND auth.role() = 'authenticated' );

-- Comment media: Public read, authenticated create
CREATE POLICY "Public read access to comment-media"
ON storage.objects FOR SELECT
USING ( bucket_id = 'comment-media' );

CREATE POLICY "Authenticated users can upload comment media"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'comment-media' AND auth.role() = 'authenticated' );

-- Avatars: Public read, authenticated create
CREATE POLICY "Public read access to avatars"
ON storage.objects FOR SELECT
USING ( bucket_id = 'avatars' );

CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1] );

CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
USING ( bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1] );

SELECT 'Storage buckets created successfully!' as status;
