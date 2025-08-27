/*
# [Add is_published column to articles table]
This migration adds a new 'is_published' column to the 'articles' table to control the visibility of articles on the public-facing site.

## Query Description: [This operation adds a new `is_published` column to the `articles` table. It will default to `FALSE`, so existing articles will not be publicly visible until manually updated. This is a non-destructive change and should not affect existing data integrity.]

## Metadata:
- Schema-Category: ["Structural"]
- Impact-Level: ["Low"]
- Requires-Backup: [false]
- Reversible: [true]

## Structure Details:
- Table: articles
- Column Added: is_published (BOOLEAN, NOT NULL, DEFAULT FALSE)

## Security Implications:
- RLS Status: [Enabled]
- Policy Changes: [No]
- Auth Requirements: [None for this migration, but RLS policies should check this column for SELECT operations by non-admins.]

## Performance Impact:
- Indexes: [None added in this migration. An index might be beneficial on `is_published` if queries frequently filter by it.]
- Triggers: [None]
- Estimated Impact: [Low. The operation will be fast on tables of small to medium size.]
*/

ALTER TABLE public.articles
ADD COLUMN is_published BOOLEAN NOT NULL DEFAULT FALSE;
