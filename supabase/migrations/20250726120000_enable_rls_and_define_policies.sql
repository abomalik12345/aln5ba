/*
# [SECURITY] Enable Row Level Security (RLS) and Define Policies
This migration secures the application by enabling Row Level Security on all public tables and defining access policies for different user roles.

## Query Description: [This is a critical security update. It restricts direct database access to prevent unauthorized data exposure or modification. Without these policies, any user with the public API key could potentially read, modify, or delete all data in your database. It is strongly recommended to apply this migration immediately. No data will be lost during this process.]

## Metadata:
- Schema-Category: ["Security", "Structural"]
- Impact-Level: ["High"]
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Enables RLS on tables: profiles, apartments, articles, bookings, reviews.
- Creates a helper function `is_admin(uuid)` to check user roles.
- Creates SELECT, INSERT, UPDATE, DELETE policies for each table based on user roles (public, authenticated user, owner, admin).

## Security Implications:
- RLS Status: [Enabled]
- Policy Changes: [Yes]
- Auth Requirements: [Policies are based on `auth.uid()` and a custom `is_admin` function.]

## Performance Impact:
- Indexes: [None]
- Triggers: [None]
- Estimated Impact: [Slight overhead on queries due to RLS policy checks, which is necessary for security. The impact is generally minimal with well-defined policies.]
*/

-- 1. Create a helper function to check for admin role
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = user_id AND role = 'admin'
  );
END;
$$;

-- 2. Secure 'profiles' table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow users to view their own profile" ON public.profiles;
CREATE POLICY "Allow users to view their own profile" ON public.profiles
FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Allow users to update their own profile" ON public.profiles;
CREATE POLICY "Allow users to update their own profile" ON public.profiles
FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Allow admins full access to profiles" ON public.profiles;
CREATE POLICY "Allow admins full access to profiles" ON public.profiles
FOR ALL USING (public.is_admin(auth.uid()));


-- 3. Secure 'apartments' table
ALTER TABLE public.apartments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to published apartments" ON public.apartments;
CREATE POLICY "Allow public read access to published apartments" ON public.apartments
FOR SELECT USING (is_published = true);

DROP POLICY IF EXISTS "Allow owners to manage their own apartments" ON public.apartments;
CREATE POLICY "Allow owners to manage their own apartments" ON public.apartments
FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Allow admins full access to apartments" ON public.apartments;
CREATE POLICY "Allow admins full access to apartments" ON public.apartments
FOR ALL USING (public.is_admin(auth.uid()));


-- 4. Secure 'articles' table
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to published articles" ON public.articles;
CREATE POLICY "Allow public read access to published articles" ON public.articles
FOR SELECT USING (is_published = true);

DROP POLICY IF EXISTS "Allow admins full access to articles" ON public.articles;
CREATE POLICY "Allow admins full access to articles" ON public.articles
FOR ALL USING (public.is_admin(auth.uid()));


-- 5. Secure 'bookings' table
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow users to manage their own bookings" ON public.bookings;
CREATE POLICY "Allow users to manage their own bookings" ON public.bookings
FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Allow apartment owners to view their bookings" ON public.bookings;
CREATE POLICY "Allow apartment owners to view their bookings" ON public.bookings
FOR SELECT USING (
  EXISTS (
    SELECT 1
    FROM public.apartments
    WHERE apartments.id = bookings.apartment_id AND apartments.owner_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Allow admins full access to bookings" ON public.bookings;
CREATE POLICY "Allow admins full access to bookings" ON public.bookings
FOR ALL USING (public.is_admin(auth.uid()));


-- 6. Secure 'reviews' table
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to reviews" ON public.reviews;
CREATE POLICY "Allow public read access to reviews" ON public.reviews
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow users to manage their own reviews" ON public.reviews;
CREATE POLICY "Allow users to manage their own reviews" ON public.reviews
FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Allow admins full access to reviews" ON public.reviews;
CREATE POLICY "Allow admins full access to reviews" ON public.reviews
FOR ALL USING (public.is_admin(auth.uid()));
