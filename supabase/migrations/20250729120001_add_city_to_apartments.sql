/*
# [Operation Name]
Add 'city' column to 'apartments' table

## Query Description: [This operation adds a new 'city' column to the 'apartments' table. It is a non-destructive change that is required for the application to filter and display apartments by city. The column will default to 'أسوان' for all existing and new records, as requested.]

## Metadata:
- Schema-Category: ["Structural"]
- Impact-Level: ["Low"]
- Requires-Backup: [false]
- Reversible: [true]

## Structure Details:
- Table: public.apartments
- Column Added: city (TEXT)
- Default Value: 'أسوان'
- Constraint: NOT NULL

## Security Implications:
- RLS Status: [No Change]
- Policy Changes: [No]
- Auth Requirements: [None]

## Performance Impact:
- Indexes: [None Added]
- Triggers: [None Added]
- Estimated Impact: [Low. The operation will be fast on tables of small to medium size. No performance degradation is expected.]
*/

-- Add the city column to the apartments table
ALTER TABLE public.apartments
ADD COLUMN city TEXT NOT NULL DEFAULT 'أسوان';

-- Add a comment to the new column for clarity
COMMENT ON COLUMN public.apartments.city IS 'The city where the apartment is located. Defaults to Aswan.';
