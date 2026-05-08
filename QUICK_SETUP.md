# Quick Supabase Auth Setup

## 1. Enable Anonymous Sign-ins (für Gäste)

1. Gehe zu deinem Supabase Dashboard: https://supabase.com/dashboard/project/tanbtfkjctvnbwycrpjq
2. Klicke auf **Authentication** → **Providers**
3. Scrolle zu **Anonymous** und aktiviere es

## 2. Erstelle Admin-User

1. Im Supabase Dashboard: **Authentication** → **Users**
2. Klicke **Add User** → **Create new user**
3. Email: `admin@example.com`
4. Password: `admin123`
5. Aktiviere **Auto Confirm User**
6. Klicke **Create User**
7. Nach dem Erstellen: Klicke auf den User
8. Gehe zu **Raw User Meta Data** und füge hinzu:
   ```json
   {
     "role": "admin"
   }
   ```
9. Speichern

## 3. Fertig!

**Admin Login:**
- Email: `admin@example.com`
- Password: `admin123`

**Guest Login:**
- Email: beliebig
- Code: `GH2024`
