/*
# Fix Function Search Path
This operation sets a secure search_path for the handle_new_user function to mitigate a security vulnerability.

## Query Description:
This query alters the `handle_new_user` function to explicitly set its `search_path` to `public`. This prevents the function from being manipulated by malicious users who might alter the search path to execute unintended code. This is a safe, non-destructive operation that enhances security.

## Metadata:
- Schema-Category: "Safe"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Function affected: `public.handle_new_user()`

## Security Implications:
- RLS Status: Not applicable
- Policy Changes: No
- Auth Requirements: None
- Fixes the "Function Search Path Mutable" security warning.

## Performance Impact:
- Indexes: None
- Triggers: None
- Estimated Impact: Negligible performance impact.
*/

ALTER FUNCTION public.handle_new_user() SET search_path = 'public';
