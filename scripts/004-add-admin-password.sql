-- Add password column to admin_users table if it doesn't exist
ALTER TABLE admin_users ADD COLUMN password_hash TEXT;

-- Update the admin user with a hashed password (for "admin123")
-- Using bcrypt hash: $2a$10$QIj8/kABqL2XP7g8bNjzOeUKdW2qqTy6l8gDYk8VF9/d0X0Gg7vDq
UPDATE admin_users 
SET password_hash = '$2a$10$QIj8/kABqL2XP7g8bNjzOeUKdW2qqTy6l8gDYk8VF9/d0X0Gg7vDq'
WHERE username = 'admin';

COMMIT;
