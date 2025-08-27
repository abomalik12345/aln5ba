/*
# [Function] Create is_admin helper function
[This function checks if a user has the 'admin' role in the profiles table.]

## Query Description: [Creates a reusable function to simplify RLS policies. It is safe and does not modify data.]

## Metadata:
- Schema-Category: ["Structural"]
- Impact-Level: ["Low"]
- Requires-Backup: [false]
- Reversible: [true]

## Structure Details:
[Creates a new function `public.is_admin`]

## Security Implications:
- RLS Status: [N/A]
- Policy Changes: [No]
- Auth Requirements: [None]

## Performance Impact:
- Indexes: [N/A]
- Triggers: [N/A]
- Estimated Impact: [Negligible impact, used in RLS policies.]
*/
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = user_id AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


/*
# [RLS] Enable RLS and define policies for 'profiles' table
[Secures user profile data.]

## Query Description: [Enables Row Level Security for the profiles table. Users can only see and update their own profile. Admins can see all profiles.]

## Metadata:
- Schema-Category: ["Security"]
- Impact-Level: ["High"]
- Requires-Backup: [true]
- Reversible: [true]
*/
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_admin(auth.uid()));

/*
# [RLS] Enable RLS and define policies for 'apartments' table
[Secures apartment data.]

## Query Description: [Enables RLS for apartments. Allows public read access to published apartments. Admins have full access.]

## Metadata:
- Schema-Category: ["Security"]
- Impact-Level: ["High"]
- Requires-Backup: [true]
- Reversible: [true]
*/
ALTER TABLE public.apartments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published apartments" ON public.apartments;
CREATE POLICY "Public can read published apartments"
  ON public.apartments FOR SELECT
  USING (is_published = true);

DROP POLICY IF EXISTS "Admins have full access to apartments" ON public.apartments;
CREATE POLICY "Admins have full access to apartments"
  ON public.apartments FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

/*
# [RLS] Enable RLS and define policies for 'bookings' table
[Secures booking data.]

## Query Description: [Enables RLS for bookings. Users can only see their own bookings. Admins can see all bookings.]

## Metadata:
- Schema-Category: ["Security"]
- Impact-Level: ["High"]
- Requires-Backup: [true]
- Reversible: [true]
*/
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own bookings" ON public.bookings;
CREATE POLICY "Users can view their own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own bookings" ON public.bookings;
CREATE POLICY "Users can create their own bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own bookings" ON public.bookings;
CREATE POLICY "Users can update their own bookings"
  ON public.bookings FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins have full access to bookings" ON public.bookings;
CREATE POLICY "Admins have full access to bookings"
  ON public.bookings FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

/*
# [RLS] Enable RLS and define policies for 'articles' table
[Secures article data.]

## Query Description: [Enables RLS for articles. Allows public read access to published articles. Admins have full access.]

## Metadata:
- Schema-Category: ["Security"]
- Impact-Level: ["High"]
- Requires-Backup: [true]
- Reversible: [true]
*/
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published articles" ON public.articles;
CREATE POLICY "Public can read published articles"
  ON public.articles FOR SELECT
  USING (is_published = true);

DROP POLICY IF EXISTS "Admins have full access to articles" ON public.articles;
CREATE POLICY "Admins have full access to articles"
  ON public.articles FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

/*
# [RLS] Enable RLS and define policies for 'reviews' table
[Secures review data.]

## Query Description: [Enables RLS for reviews. Allows public read access. Authenticated users can create, update, and delete their own reviews. Admins have full access.]

## Metadata:
- Schema-Category: ["Security"]
- Impact-Level: ["High"]
- Requires-Backup: [true]
- Reversible: [true]
*/
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read all reviews" ON public.reviews;
CREATE POLICY "Public can read all reviews"
  ON public.reviews FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can insert their own reviews" ON public.reviews;
CREATE POLICY "Users can insert their own reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- FIX: Split the faulty UPDATE/DELETE policy into two separate policies.
DROP POLICY IF EXISTS "Users can manage their own reviews" ON public.reviews; -- Drop old faulty policy if it exists
DROP POLICY IF EXISTS "Users can update their own reviews" ON public.reviews;
CREATE POLICY "Users can update their own reviews"
  ON public.reviews FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own reviews" ON public.reviews;
CREATE POLICY "Users can delete their own reviews"
  ON public.reviews FOR DELETE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins have full access to reviews" ON public.reviews;
CREATE POLICY "Admins have full access to reviews"
  ON public.reviews FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));
