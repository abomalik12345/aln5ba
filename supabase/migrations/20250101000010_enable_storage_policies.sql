/*
# [Enable Storage Policies]
This migration enables Row Level Security (RLS) on Supabase Storage and creates policies to allow admins to upload apartment images and all users to view them. This is a critical security step for managing file uploads.

## Query Description: This operation secures the file storage.
1. Enables RLS on the `storage.objects` table.
2. Creates a policy allowing anyone to view (`SELECT`) images in the `apartment-images` bucket.
3. Creates a policy allowing users with the 'admin' role to upload, update, and delete (`INSERT`, `UPDATE`, `DELETE`) images in the `apartment-images` bucket.

## Metadata:
- Schema-Category: "Security"
- Impact-Level: "Medium"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Affects: `storage.objects` table.
- Creates policies for a bucket named `apartment-images`.

## Security Implications:
- RLS Status: Enabled
- Policy Changes: Yes
- Auth Requirements: Admin role required for uploads.

## Performance Impact:
- Indexes: None
- Triggers: None
- Estimated Impact: Low. RLS adds a minor overhead to storage queries, which is negligible for this use case.
*/

-- 1. Enable RLS for storage objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 2. Create policy for public read access to apartment images
CREATE POLICY "Allow public read access to apartment images"
ON storage.objects FOR SELECT
TO public
USING ( bucket_id = 'apartment-images' );

-- 3. Create policy for admin to manage apartment images
CREATE POLICY "Allow admin to manage apartment images"
ON storage.objects FOR INSERT, UPDATE, DELETE
TO authenticated
WITH CHECK (
  bucket_id = 'apartment-images' AND
  (select role from public.profiles where id = auth.uid()) = 'admin'
);
