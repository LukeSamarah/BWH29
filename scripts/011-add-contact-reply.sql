-- Add reply columns to contact_submissions
ALTER TABLE contact_submissions ADD COLUMN IF NOT EXISTS admin_reply TEXT;
ALTER TABLE contact_submissions ADD COLUMN IF NOT EXISTS admin_reply_at TIMESTAMP WITH TIME ZONE;
