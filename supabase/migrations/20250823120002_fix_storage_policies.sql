/*
# [Fix] Storage Object Policies
Corrects the previously failed migration by creating separate RLS policies for INSERT, UPDATE, and DELETE operations on the storage.objects table for admins. This is a critical security and functionality fix.

## Query Description: This operation corrects a syntax error in the previous migration. It creates three distinct Row Level Security (RLS) policies to allow users with the 'admin' role to insert, update, and delete images within the 'apartment-images' storage bucket. This ensures that only administrators can manage apartment photos, which is essential for the admin dashboard functionality. No data is at risk.

## Metadata:
- Schema-Category: ["Structural", "Security"]
- Impact-Level: ["Low"]
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Tables affected: storage.objects
- Policies created:
  - "Allow admin to insert apartment images"
  - "Allow admin to update apartment images"
  - "Allow admin to delete apartment images"

## Security Implications:
- RLS Status: Enabled
- Policy Changes: Yes (Correcting faulty policies)
- Auth Requirements: User must be authenticated and have the 'admin' role.

## Performance Impact:
- Indexes: None
- Triggers: None
- Estimated Impact: Negligible. RLS policies add a minor overhead to queries, but it is essential for security.
*/

-- Drop the faulty policies if they exist from a partial migration
DROP POLICY IF EXISTS "Allow admin to manage apartment images" ON storage.objects;

-- Policy for INSERT
CREATE POLICY "Allow admin to insert apartment images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'apartment-images' AND
  (select role from public.profiles where id = auth.uid()) = 'admin'
);

-- Policy for UPDATE
CREATE POLICY "Allow admin to update apartment images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'apartment-images' AND
  (select role from public.profiles where id = auth.uid()) = 'admin'
)
WITH CHECK (
  bucket_id = 'apartment-images' AND
  (select role from public.profiles where id = auth.uid()) = 'admin'
);

-- Policy for DELETE
CREATE POLICY "Allow admin to delete apartment images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'apartment-images' AND
  (select role from public.profiles where id = auth.uid()) = 'admin'
);
