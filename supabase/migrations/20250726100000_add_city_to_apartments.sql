/*
# [Add City Column to Apartments]
This migration adds a 'city' column to the 'apartments' table to store the location city of the property.

## Query Description: [This operation adds a new 'city' column to the 'apartments' table. It is a non-destructive change. Existing rows will have a NULL value for this new column initially, which can be updated later.]

## Metadata:
- Schema-Category: ["Structural"]
- Impact-Level: ["Low"]
- Requires-Backup: [false]
- Reversible: [true]

## Structure Details:
- Table: public.apartments
- Column Added: city (TEXT)

## Security Implications:
- RLS Status: [Enabled]
- Policy Changes: [No]
- Auth Requirements: [None for this change]

## Performance Impact:
- Indexes: [None added in this migration]
- Triggers: [None added/modified]
- Estimated Impact: [Low. The impact on performance will be negligible until the column is indexed and heavily queried.]
*/

ALTER TABLE public.apartments
ADD COLUMN city TEXT;

COMMENT ON COLUMN public.apartments.city IS 'The city where the apartment is located.';
