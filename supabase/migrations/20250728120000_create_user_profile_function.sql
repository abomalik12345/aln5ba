/*
# Create User Profile Function and Trigger
This migration creates a function to automatically add a new user to the `profiles` table upon sign-up and a trigger to execute it.

## Query Description:
This operation is safe and structural. It adds a new function `handle_new_user` and a trigger `on_auth_user_created`. This ensures that every new user registered via Supabase Auth will have a corresponding entry in the `public.profiles` table, which is essential for the application to function correctly. It prevents errors where the application tries to fetch a profile that doesn't exist.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true (by dropping the trigger and function)

## Structure Details:
- Adds function: `public.handle_new_user()`
- Adds trigger: `on_auth_user_created` on `auth.users`

## Security Implications:
- RLS Status: Not directly affected, but enables RLS policies on `profiles` to work correctly by ensuring profiles exist.
- Policy Changes: No
- Auth Requirements: The trigger fires on user creation in `auth.users`.

## Performance Impact:
- Indexes: None
- Triggers: Adds one trigger on `auth.users` table for INSERT operations. The impact is negligible.
- Estimated Impact: Low.
*/

-- 1. Create the function to handle new user creation
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    'user'
  );
  return new;
end;
$$;

-- 2. Create the trigger to execute the function after a new user is created in auth.users
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
