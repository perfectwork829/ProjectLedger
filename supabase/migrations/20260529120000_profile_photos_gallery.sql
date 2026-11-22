-- Multiple profile photos for clients + personnel.
-- profile_photo_url remains the single display photo shown on the frontend.

ALTER TABLE public.clients
  ADD COLUMN IF NOT EXISTS profile_photos jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.personnel
  ADD COLUMN IF NOT EXISTS profile_photos jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Backfill gallery from existing single profile photo.
UPDATE public.clients
SET profile_photos = jsonb_build_array(profile_photo_url)
WHERE profile_photo_url IS NOT NULL
  AND btrim(profile_photo_url) <> ''
  AND (
    profile_photos IS NULL
    OR profile_photos = '[]'::jsonb
    OR jsonb_typeof(profile_photos) <> 'array'
  );

UPDATE public.personnel
SET profile_photos = jsonb_build_array(profile_photo_url)
WHERE profile_photo_url IS NOT NULL
  AND btrim(profile_photo_url) <> ''
  AND (
    profile_photos IS NULL
    OR profile_photos = '[]'::jsonb
    OR jsonb_typeof(profile_photos) <> 'array'
  );

COMMENT ON COLUMN public.clients.profile_photos IS
  'All profile photo URLs; profile_photo_url is the one shown on the frontend.';
COMMENT ON COLUMN public.personnel.profile_photos IS
  'All profile photo URLs; profile_photo_url is the one shown on the frontend.';
