/*
# تأمين مسار البحث للدوال
يقوم هذا التعديل بتحديد مسار البحث (search_path) للدالة `handle_new_user` بشكل صريح، مما يعزز أمانها ويمنع هجمات استغلال مسار البحث.

## Query Description: This operation secures the `handle_new_user` function by setting a fixed `search_path`. This prevents potential hijacking attacks where a malicious user could create functions in other schemas that get executed unintentionally. It's a low-risk, high-impact security improvement.

## Metadata:
- Schema-Category: "Security"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Function affected: `public.handle_new_user()`

## Security Implications:
- RLS Status: Not applicable
- Policy Changes: No
- Auth Requirements: None

## Performance Impact:
- Indexes: None
- Triggers: None
- Estimated Impact: Negligible performance impact.
*/

ALTER FUNCTION public.handle_new_user() SET search_path = public;
