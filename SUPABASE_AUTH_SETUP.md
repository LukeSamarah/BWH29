# Supabase Auth Setup Guide

## Admin User erstellen

Da wir jetzt Supabase Auth nutzen, musst du den Admin-User direkt im Supabase Dashboard erstellen:

### Schritt 1: Supabase Dashboard öffnen
1. Gehe zu [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Wähle dein Projekt: `tanbtfkjctvnbwycrpjq`

### Schritt 2: Admin-User erstellen
1. Navigiere zu **Authentication** → **Users**
2. Klicke auf **Add User** → **Create new user**
3. Fülle die Felder aus:
   - **Email:** `admin@travelguide.com` (oder deine Email)
   - **Password:** `admin123` (oder ein sicheres Passwort)
   - **Auto Confirm User:** ✅ **JA** (wichtig!)

### Schritt 3: Admin-Role hinzufügen
1. Klicke auf den neu erstellten User
2. Scrolle nach unten zu **User Metadata**
3. Bearbeite das `raw_user_meta_data` JSON:
   ```json
   {
     "role": "admin"
   }
   ```
4. Speichern

### Schritt 4: SQL-Skript ausführen
Führe das Skript `/scripts/007-setup-supabase-auth.sql` im SQL Editor aus, um die RLS-Policies zu aktualisieren.

## Guest Login

Für Gäste nutzen wir **Magic Links** (passwortloser Login):
1. Gast gibt seine Email ein
2. Supabase sendet einen Magic Link
3. Gast klickt auf den Link und ist eingeloggt
4. Der Access-Code wird weiterhin geprüft, aber nur als zusätzliche Validierung

## Login-Credentials

Nach dem Setup:

**Admin Login:**
- Email: `admin@travelguide.com`
- Password: `admin123`

**Guest Login:**  
- Email: Beliebige Email
- Code: `GH2024` (wird nach Magic Link überprüft)

## Sicherheit

- Passwörter werden von Supabase automatisch mit bcrypt gehasht
- Sessions werden sicher in HTTP-only Cookies gespeichert
- RLS Policies nutzen jetzt `auth.uid()` und User-Metadata
- Kein Custom Password-Hashing mehr nötig
