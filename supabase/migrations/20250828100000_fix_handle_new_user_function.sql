/*
# [Fix User Profile Creation Trigger]
This migration script corrects the `handle_new_user` function and its associated trigger. The previous implementation likely had permission or schema visibility issues, preventing it from creating a user profile in the `public.profiles` table after a new user signed up in `auth.users`. This script ensures the function runs with the necessary permissions and can correctly access the tables it needs.

## Query Description: [This operation will drop and recreate the function and trigger responsible for creating user profiles. It fixes a critical bug in the user registration flow. There is no risk to existing user data, as it only affects the creation of new users.]

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Medium"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Function `handle_new_user` will be dropped and recreated.
- Trigger `on_auth_user_created` on table `auth.users` will be dropped and recreated.

## Security Implications:
- RLS Status: Enabled
- Policy Changes: No
- Auth Requirements: The function is set to `SECURITY DEFINER` to allow it to insert into the `public.profiles` table, which is a standard and secure practice for this type of trigger.

## Performance Impact:
- Indexes: None
- Triggers: Recreated
- Estimated Impact: Negligible. This trigger only runs once per new user registration.
*/

-- Step 1: Drop the existing trigger and function if they exist to ensure a clean setup.
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user;

-- Step 2: Create the function to handle new user creation.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    'user' -- Default role for new users
  );
  RETURN new;
END;
$$;

-- Step 3: Create the trigger to call the function after a new user is inserted.
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
