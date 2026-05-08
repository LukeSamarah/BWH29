# Supabase Setup Guide

## 1. Datenbank-Tabellen erstellen

Führe `/scripts/001-create-schema-with-rls.sql` im Supabase SQL Editor aus:
- Gehe zu: https://app.supabase.com → Dein Projekt → SQL Editor
- Erstelle neue Query
- Kopiere den kompletten Inhalt von `001-create-schema-with-rls.sql`
- Führe aus (Play-Button)

Das erstellt:
- 7 Tabellen mit allen Spalten
- Row Level Security (RLS) Policies
- Automatische Timestamps
- Sample-Daten für Tests

## 2. Storage für Bilder einrichten

### Schritt 1: Storage Bucket erstellen (Manuell im UI)
- Gehe zu: https://app.supabase.com → Dein Projekt → Storage
- Klick auf "New Bucket"
- Name: `review-photos`
- Public bucket: **AUSSCHALTEN** (unchecked)
- Create bucket

### Schritt 2: Storage RLS Policies erstellen
Führe `/scripts/002-setup-storage-buckets.sql` im SQL Editor aus:
- Das erstellt die Sicherheits-Policies für Foto-Uploads
- Gäste können nur ihre eigenen Fotos hochladen
- Admins können alles sehen und löschen

## 3. Environment Variables setzen

In deinem `.env.local` brauchst du:
```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY (nur für Server Actions)
```

Diese findest du unter:
- Project Settings → API
- URL: `NEXT_PUBLIC_SUPABASE_URL`
- anon public key: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- service_role secret key: `SUPABASE_SERVICE_ROLE_KEY`

## 4. Authentifizierung einrichten

Supabase Auth sollte bereits aktiviert sein. Konfiguriere:
- Gehe zu: Authentication → Providers
- Email/Password ist default aktiviert ✓

## 5. Test-Daten

Nach dem Skript-Ausführen:

**Admin Login:**
- Username: `admin`
- Password: `admin123`
- Email: `admin@travelguide.local`

**Guest Code:**
- Access Code: `GH2024`

## 6. Storage Helper verwenden

In deinen Components kannst du die Storage-Funktionen nutzen:

```typescript
import { uploadReviewPhotos, deleteReviewPhoto } from '@/lib/supabase-storage'

// Fotos hochladen
const photoUrls = await uploadReviewPhotos(files, userId, reviewId)

// Foto löschen
await deleteReviewPhoto(photoUrl)
```

## Sicherheit (RLS Policies)

✓ **Gäste** - Dürfen nur:
- Ihre eigenen Reviews lesen/erstellen
- Ihre eigenen Fotos hochladen
- Veröffentlichte Reviews anderer sehen

✓ **Admins** - Dürfen:
- Alle Reviews sehen + moderieren
- Alle Fotos verwalten
- Property Settings ändern
- Attractions & Tips verwalten

✓ **Storage** - Fotos sind organisiert nach:
`review-photos/{user_id}/{review_id}/{filename}`

## Troubleshooting

**"Permission denied" bei Reviews:**
- Stelle sicher, dass RLS Policies aktiviert sind
- Gehe zu: SQL Editor → Prüfe die Policies

**Fotos hochladen funktioniert nicht:**
- Storage Bucket muss "public bucket" = false sein
- Führe 002-setup-storage-buckets.sql aus

**Auth funktioniert nicht:**
- Prüfe NEXT_PUBLIC_SUPABASE_URL und Keys
- Stelle sicher, dass Email/Password Provider aktiviert ist
