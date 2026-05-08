-- ==========================================
-- SUPABASE SCHEMA SETUP
-- Complete database schema with RLS policies
-- ==========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. ENUMS
-- ==========================================

CREATE TYPE user_role AS ENUM ('guest', 'admin');
CREATE TYPE review_status AS ENUM ('pending', 'published', 'rejected');
CREATE TYPE tip_category AS ENUM ('restaurant', 'shopping', 'activity', 'attraction');

-- ==========================================
-- 2. TABLES
-- ==========================================

-- Users (extended from Supabase Auth)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  user_role user_role NOT NULL DEFAULT 'guest',
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Admin Users (separate table for admin-specific data)
CREATE TABLE public.admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Property Settings (single record, admin only)
CREATE TABLE public.property_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  guest_access_code TEXT UNIQUE NOT NULL,
  wifi_name TEXT,
  wifi_password TEXT,
  smart_tv_code TEXT,
  heating_code TEXT,
  door_lock_code TEXT,
  property_name TEXT NOT NULL DEFAULT 'Your Property',
  property_address TEXT,
  check_in_time TEXT DEFAULT '15:00',
  check_out_time TEXT DEFAULT '11:00',
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Reviews
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  text TEXT NOT NULL,
  photos JSONB DEFAULT '[]'::jsonb,
  status review_status NOT NULL DEFAULT 'pending',
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  admin_response_text TEXT,
  admin_response_date TIMESTAMP WITH TIME ZONE,
  admin_response_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Attractions
CREATE TABLE public.attractions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  distance TEXT,
  rating DECIMAL(2,1),
  published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Local Tips / Recommendations
CREATE TABLE public.local_tips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  category tip_category NOT NULL,
  description TEXT NOT NULL,
  distance TEXT,
  hours TEXT,
  phone TEXT,
  website TEXT,
  address TEXT,
  published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Guest Access Codes (track which guests have access)
CREATE TABLE public.guest_access_codes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  email TEXT,
  name TEXT,
  valid_from TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  valid_until TIMESTAMP WITH TIME ZONE,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 3. INDEXES
-- ==========================================

CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_role ON public.users(user_role);
CREATE INDEX idx_reviews_email ON public.reviews(guest_email);
CREATE INDEX idx_reviews_status ON public.reviews(status);
CREATE INDEX idx_reviews_created_at ON public.reviews(created_at DESC);
CREATE INDEX idx_attractions_published ON public.attractions(published);
CREATE INDEX idx_local_tips_published ON public.local_tips(published);
CREATE INDEX idx_local_tips_category ON public.local_tips(category);
CREATE INDEX idx_guest_codes_code ON public.guest_access_codes(code);
CREATE INDEX idx_guest_codes_active ON public.guest_access_codes(active);

-- ==========================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ==========================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attractions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.local_tips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guest_access_codes ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- USERS TABLE POLICIES
-- ==========================================

-- Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- Admins can read all users
CREATE POLICY "Admins can read all users"
  ON public.users FOR SELECT
  USING (
    auth.uid() IN (
      SELECT id FROM public.users WHERE user_role = 'admin'
    )
  );

-- ==========================================
-- ADMIN_USERS TABLE POLICIES
-- ==========================================

-- Admins can read admin_users
CREATE POLICY "Admins can read admin_users"
  ON public.admin_users FOR SELECT
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Only one admin can update admin info (their own)
CREATE POLICY "Admins can update own admin info"
  ON public.admin_users FOR UPDATE
  USING (auth.uid() = user_id);

-- ==========================================
-- PROPERTY_SETTINGS TABLE POLICIES
-- ==========================================

-- Everyone (guests + admins) can read published property info
CREATE POLICY "Everyone can read property name and address"
  ON public.property_settings FOR SELECT
  USING (TRUE);

-- Only admins can read sensitive property info
CREATE POLICY "Admins can read all property settings"
  ON public.property_settings FOR SELECT
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Only admins can update property settings
CREATE POLICY "Admins can update property settings"
  ON public.property_settings FOR UPDATE
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Only admins can delete property settings
CREATE POLICY "Admins can delete property settings"
  ON public.property_settings FOR DELETE
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- ==========================================
-- REVIEWS TABLE POLICIES
-- ==========================================

-- Guests can only see published reviews
CREATE POLICY "Guests can see published reviews"
  ON public.reviews FOR SELECT
  USING (status = 'published' OR guest_email = auth.jwt() ->> 'email');

-- Admins can see all reviews
CREATE POLICY "Admins can see all reviews"
  ON public.reviews FOR SELECT
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Guests can insert reviews
CREATE POLICY "Guests can insert reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (TRUE);

-- Guests can only update their own reviews (if still pending)
CREATE POLICY "Guests can update own pending reviews"
  ON public.reviews FOR UPDATE
  USING (
    guest_email = auth.jwt() ->> 'email'
    AND status = 'pending'
  );

-- Admins can update reviews (for moderation responses)
CREATE POLICY "Admins can update reviews"
  ON public.reviews FOR UPDATE
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Admins can delete reviews
CREATE POLICY "Admins can delete reviews"
  ON public.reviews FOR DELETE
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- ==========================================
-- ATTRACTIONS TABLE POLICIES
-- ==========================================

-- Everyone can see published attractions
CREATE POLICY "Everyone can see published attractions"
  ON public.attractions FOR SELECT
  USING (published = TRUE);

-- Admins can see all attractions (including unpublished)
CREATE POLICY "Admins can see all attractions"
  ON public.attractions FOR SELECT
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Only admins can insert attractions
CREATE POLICY "Admins can insert attractions"
  ON public.attractions FOR INSERT
  WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Only admins can update attractions
CREATE POLICY "Admins can update attractions"
  ON public.attractions FOR UPDATE
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Only admins can delete attractions
CREATE POLICY "Admins can delete attractions"
  ON public.attractions FOR DELETE
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- ==========================================
-- LOCAL_TIPS TABLE POLICIES
-- ==========================================

-- Everyone can see published tips
CREATE POLICY "Everyone can see published local tips"
  ON public.local_tips FOR SELECT
  USING (published = TRUE);

-- Admins can see all tips (including unpublished)
CREATE POLICY "Admins can see all local tips"
  ON public.local_tips FOR SELECT
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Only admins can insert tips
CREATE POLICY "Admins can insert local tips"
  ON public.local_tips FOR INSERT
  WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Only admins can update tips
CREATE POLICY "Admins can update local tips"
  ON public.local_tips FOR UPDATE
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Only admins can delete tips
CREATE POLICY "Admins can delete local tips"
  ON public.local_tips FOR DELETE
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- ==========================================
-- GUEST_ACCESS_CODES TABLE POLICIES
-- ==========================================

-- Admins can read all codes
CREATE POLICY "Admins can read guest access codes"
  ON public.guest_access_codes FOR SELECT
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Admins can insert new codes
CREATE POLICY "Admins can insert guest access codes"
  ON public.guest_access_codes FOR INSERT
  WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Admins can update codes
CREATE POLICY "Admins can update guest access codes"
  ON public.guest_access_codes FOR UPDATE
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- Admins can delete codes
CREATE POLICY "Admins can delete guest access codes"
  ON public.guest_access_codes FOR DELETE
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users
    )
  );

-- ==========================================
-- 5. INITIAL DATA
-- ==========================================

-- Insert default property settings
INSERT INTO public.property_settings (
  guest_access_code,
  property_name,
  property_address,
  check_in_time,
  check_out_time,
  wifi_name,
  wifi_password
) VALUES (
  'GH2024',
  'Alpine Wellness Retreat',
  '123 Mountain View Drive',
  '15:00',
  '11:00',
  'WIFI_GUEST',
  'Welcome123!'
) ON CONFLICT DO NOTHING;

-- Insert sample attractions
INSERT INTO public.attractions (title, description, published) VALUES
  ('Mountain Peak Hiking Trail', 'Beautiful scenic hike with stunning valley views', TRUE),
  ('Local Museum', 'Explore regional history and culture', TRUE),
  ('Beach Park', 'Perfect for swimming and water activities', TRUE)
ON CONFLICT DO NOTHING;

-- Insert sample tips
INSERT INTO public.local_tips (title, category, description, published) VALUES
  ('The Mountain Bistro', 'restaurant', 'Cozy restaurant with authentic local cuisine', TRUE),
  ('Alpine Shopping Center', 'shopping', 'Modern shopping mall with all major brands', TRUE),
  ('Water Sports Rentals', 'activity', 'Rent kayaks and paddleboards', TRUE)
ON CONFLICT DO NOTHING;

-- ==========================================
-- TRIGGER: Auto-update updated_at
-- ==========================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_property_settings_updated_at BEFORE UPDATE ON public.property_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_attractions_updated_at BEFORE UPDATE ON public.attractions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_local_tips_updated_at BEFORE UPDATE ON public.local_tips
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_guest_access_codes_updated_at BEFORE UPDATE ON public.guest_access_codes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
