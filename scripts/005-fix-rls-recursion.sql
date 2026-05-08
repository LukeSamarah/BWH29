-- Disable RLS temporarily to fix the infinite recursion issue
ALTER TABLE admin_users DISABLE ROW LEVEL SECURITY;
ALTER TABLE property_settings DISABLE ROW LEVEL SECURITY;
ALTER TABLE reviews DISABLE ROW LEVEL SECURITY;
ALTER TABLE guest_access_codes DISABLE ROW LEVEL SECURITY;
ALTER TABLE attractions DISABLE ROW LEVEL SECURITY;
ALTER TABLE local_tips DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "admin_users_admin_only" ON admin_users;
DROP POLICY IF EXISTS "admin_users_view_own" ON admin_users;
DROP POLICY IF EXISTS "property_settings_admin_read" ON property_settings;
DROP POLICY IF EXISTS "property_settings_admin_update" ON property_settings;
DROP POLICY IF EXISTS "reviews_public_published" ON reviews;
DROP POLICY IF EXISTS "reviews_guest_own" ON reviews;
DROP POLICY IF EXISTS "reviews_guest_insert" ON reviews;
DROP POLICY IF EXISTS "reviews_admin_all" ON reviews;
DROP POLICY IF EXISTS "reviews_admin_update" ON reviews;
DROP POLICY IF EXISTS "guest_access_codes_insert" ON guest_access_codes;
DROP POLICY IF EXISTS "guest_access_codes_view" ON guest_access_codes;
DROP POLICY IF EXISTS "attractions_public_read" ON attractions;
DROP POLICY IF EXISTS "attractions_admin_all" ON attractions;
DROP POLICY IF EXISTS "local_tips_public_read" ON local_tips;
DROP POLICY IF EXISTS "local_tips_admin_all" ON local_tips;

-- Re-enable RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE guest_access_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE attractions ENABLE ROW LEVEL SECURITY;
ALTER TABLE local_tips ENABLE ROW LEVEL SECURITY;

-- Create simpler, non-recursive policies

-- Admin Users - Admins can read all, no recursive checks
CREATE POLICY "admin_users_admin_read" ON admin_users
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "admin_users_admin_update" ON admin_users
  FOR UPDATE USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Property Settings - Guests can only read, Admins can read/update
CREATE POLICY "property_settings_read" ON property_settings
  FOR SELECT USING (true);

CREATE POLICY "property_settings_update" ON property_settings
  FOR UPDATE USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Reviews - Published reviews are public, guests can insert
CREATE POLICY "reviews_published_read" ON reviews
  FOR SELECT USING (status = 'published' OR auth.role() = 'authenticated');

CREATE POLICY "reviews_insert" ON reviews
  FOR INSERT WITH CHECK (true);

CREATE POLICY "reviews_admin_update" ON reviews
  FOR UPDATE USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Guest Access Codes - Everyone can read
CREATE POLICY "guest_access_codes_read" ON guest_access_codes
  FOR SELECT USING (true);

-- Attractions - Everyone can read
CREATE POLICY "attractions_read" ON attractions
  FOR SELECT USING (published = true OR auth.role() = 'authenticated');

CREATE POLICY "attractions_admin_write" ON attractions
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "attractions_admin_update" ON attractions
  FOR UPDATE USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Local Tips - Everyone can read
CREATE POLICY "local_tips_read" ON local_tips
  FOR SELECT USING (true);

CREATE POLICY "local_tips_admin_write" ON local_tips
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "local_tips_admin_update" ON local_tips
  FOR UPDATE USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');
