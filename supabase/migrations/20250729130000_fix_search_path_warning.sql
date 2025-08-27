/*
# [Fix Function Search Path]
This operation hardens the security of the `handle_new_user` function by explicitly setting its `search_path`. This mitigates a potential security vulnerability where the function could be tricked into executing malicious code from other schemas.

## Query Description:
This query alters an existing database function. It does not affect any user data and is a safe, recommended security improvement. It ensures that the function only looks for tables and other objects within the `public` schema, preventing any potential hijacking from other schemas.

## Metadata:
- Schema-Category: "Safe"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Function affected: `public.handle_new_user()`

## Security Implications:
- RLS Status: Not Applicable
- Policy Changes: No
- Auth Requirements: This change hardens a function related to user authentication.
- Fixes: Addresses the "Function Search Path Mutable" security warning.

## Performance Impact:
- Indexes: None
- Triggers: None
- Estimated Impact: Negligible to none. This is a configuration change.
*/

ALTER FUNCTION public.handle_new_user() SET search_path = public;
