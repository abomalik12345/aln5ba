/*
    # [SECURITY] Set Search Path for handle_new_user Function
    This operation explicitly sets the search_path for the handle_new_user function to prevent potential security vulnerabilities related to search path hijacking.

    ## Query Description:
    - This is a security hardening measure.
    - It ensures that the function only searches for objects within the 'public' schema, preventing malicious or unintended function execution.
    - There is no impact on existing data.

    ## Metadata:
    - Schema-Category: "Safe"
    - Impact-Level: "Low"
    - Requires-Backup: false
    - Reversible: true (by unsetting the search_path)

    ## Structure Details:
    - Affects function: public.handle_new_user()

    ## Security Implications:
    - RLS Status: Not Applicable
    - Policy Changes: No
    - Auth Requirements: No
    - Mitigates: Search path hijacking vulnerability.

    ## Performance Impact:
    - Indexes: None
    - Triggers: None
    - Estimated Impact: Negligible. May slightly improve performance by restricting search scope.
*/
ALTER FUNCTION public.handle_new_user() SET search_path = public;
