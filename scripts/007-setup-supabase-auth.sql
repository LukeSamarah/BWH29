-- Setup Supabase Auth for Admin and Guest Users
-- This script creates users in auth.users and sets up metadata

-- 1. Create Admin User in Supabase Auth
-- Note: This should be done via Supabase Dashboard or API
-- For now, we'll create a helper function to register admins

-- 2. Add user_role to user metadata
-- We'll store the role in raw_user_meta_data

-- 3. Create a function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    SELECT COALESCE(
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin',
      false
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Update RLS policies to use Supabase Auth
-- Reviews: Admins can do everything, guests can insert
DROP POLICY IF EXISTS "reviews_admin_all" ON reviews;
CREATE POLICY "reviews_admin_all" ON reviews
  FOR ALL USING (is_admin());

-- Attractions: Admins can manage, everyone can read published
DROP POLICY IF EXISTS "attractions_admin_all" ON attractions;
CREATE POLICY "attractions_admin_all" ON attractions
  FOR ALL USING (is_admin());

-- Local Tips: Admins can manage, everyone can read
DROP POLICY IF EXISTS "local_tips_admin_all" ON local_tips;
CREATE POLICY "local_tips_admin_all" ON local_tips
  FOR ALL USING (is_admin());

-- Property Settings: Only admins
DROP POLICY IF EXISTS "property_settings_admin_all" ON property_settings;
CREATE POLICY "property_settings_admin_all" ON property_settings
  FOR ALL USING (is_admin());

-- 5. Keep the admin_users table for reference but it's no longer used for auth
-- The actual authentication is now done via Supabase Auth (auth.users)

COMMENT ON FUNCTION is_admin() IS 'Returns true if the current user has admin role in their metadata';
