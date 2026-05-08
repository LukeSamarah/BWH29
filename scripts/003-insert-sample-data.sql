-- Insert sample admin user
INSERT INTO admin_users (username, email, name)
VALUES ('admin', 'admin@example.com', 'Administrator')
ON CONFLICT (username) DO NOTHING;

-- Insert sample property settings with guest access code
INSERT INTO property_settings (
  guest_access_code,
  wifi_name,
  wifi_password,
  smart_tv_code,
  heating_code,
  door_lock_code,
  property_name,
  property_address,
  check_in_time,
  check_out_time
)
VALUES (
  'GH2024',
  'Mountain View WiFi',
  'SecurePass123!',
  '1234',
  '5678',
  '9012',
  'Alpine Retreat Vacation Rental',
  '123 Mountain Road, Alpine Valley',
  '15:00',
  '11:00'
)
ON CONFLICT DO NOTHING;

-- Insert sample published reviews
INSERT INTO reviews (guest_name, guest_email, rating, text, status)
VALUES
  (
    'Sarah M.',
    'sarah@example.com',
    5,
    'Amazing property! The view is incredible and everything was clean and well-maintained. The hosts were very responsive to any questions. Would definitely return!',
    'published'
  ),
  (
    'John D.',
    'john@example.com',
    4,
    'Beautiful location with great amenities. The WiFi could have been stronger, but overall a fantastic stay. Perfect for a mountain getaway.',
    'published'
  ),
  (
    'Emma L.',
    'emma@example.com',
    5,
    'Exceeded all expectations! The property was even more beautiful than the photos. The smart TV and heating system made it very comfortable. Highly recommended!',
    'published'
  )
ON CONFLICT DO NOTHING;
