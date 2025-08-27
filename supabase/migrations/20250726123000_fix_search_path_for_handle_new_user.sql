/*
          # Fix Function Search Path
          This operation sets a fixed `search_path` for the `handle_new_user` function to resolve the "Function Search Path Mutable" security warning. By explicitly setting the search path to `public`, we prevent potential vulnerabilities where the function could be tricked into executing code from other schemas.

          ## Query Description:
          - **Impact:** This is a low-impact, non-destructive security enhancement. It does not alter data or table structures.
          - **Safety:** This change is safe and improves the security posture of your database.
          - **Recommendation:** Applying this change is highly recommended to follow security best practices.

          ## Metadata:
          - Schema-Category: "Safe"
          - Impact-Level: "Low"
          - Requires-Backup: false
          - Reversible: true

          ## Structure Details:
          - Function Affected: `public.handle_new_user()`

          ## Security Implications:
          - RLS Status: Not affected.
          - Policy Changes: No.
          - Auth Requirements: No.
          - **Benefit:** Mitigates the "Function Search Path Mutable" security warning by preventing search path hijacking attacks.

          ## Performance Impact:
          - Indexes: Not affected.
          - Triggers: Not affected.
          - Estimated Impact: Negligible.
          */

ALTER FUNCTION public.handle_new_user() SET search_path = public;
