-- Create Admin User in Supabase Auth
-- This script creates an admin user directly in the auth.users table
-- Email: admin@example.com
-- Password: admin123

-- Insert user into auth.users (Supabase Auth table)
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin@example.com',
  crypt('admin123', gen_salt('bf')), -- bcrypt hash of 'admin123'
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"role":"admin"}', -- IMPORTANT: Set admin role in metadata
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
);

-- Verify the user was created
SELECT id, email, raw_user_meta_data->>'role' as role
FROM auth.users
WHERE email = 'admin@example.com';
