/*
# [SECURITY] Set Search Path for handle_new_user Function
This operation sets a fixed, secure search_path for the handle_new_user function.

## Query Description:
This is a security enhancement to prevent potential hijacking attacks by ensuring the function always uses the intended schemas ('public'). It mitigates the "Function Search Path Mutable" warning. This change has no impact on existing data and is very safe to apply.

## Metadata:
- Schema-Category: ["Safe", "Security"]
- Impact-Level: ["Low"]
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Function affected: public.handle_new_user()

## Security Implications:
- RLS Status: Not applicable
- Policy Changes: No
- Auth Requirements: None
- Fixes: [WARN] Function Search Path Mutable

## Performance Impact:
- Indexes: None
- Triggers: None
- Estimated Impact: Negligible.
*/
ALTER FUNCTION public.handle_new_user() SET search_path = 'public';
