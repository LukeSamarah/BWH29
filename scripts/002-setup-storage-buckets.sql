-- Supabase Storage Setup für Review-Fotos
-- Führe das im SQL Editor deines Supabase-Projekts aus

-- 1. STORAGE BUCKET ERSTELLEN
-- Hinweis: Storage Buckets können nicht per SQL erstellt werden!
-- Du musst das manuell in Supabase machen:
-- Gehe zu: Storage > New Bucket
-- Bucket Name: review-photos
-- Setze: Public bucket = FALSE (Bilder sind privat)

-- 2. STORAGE POLICIES (RLS für Storage)
-- Führe das nach dem Bucket-Erstellen aus:

-- Policy: Nur authentifizierte Gäste können ihre eigenen Review-Fotos hochladen
CREATE POLICY "Guests can upload their review photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'review-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Gäste können ihre eigenen Review-Fotos ansehen
CREATE POLICY "Guests can view their own review photos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'review-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Admins können alle Review-Fotos sehen
CREATE POLICY "Admins can view all review photos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'review-photos'
  AND EXISTS (
    SELECT 1 FROM public.users
    WHERE auth.uid() = users.id
    AND users.user_role = 'admin'
  )
);

-- Policy: Admins können Review-Fotos löschen (bei Moderation)
CREATE POLICY "Admins can delete review photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'review-photos'
  AND EXISTS (
    SELECT 1 FROM public.users
    WHERE auth.uid() = users.id
    AND users.user_role = 'admin'
  )
);
