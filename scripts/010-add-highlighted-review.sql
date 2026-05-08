-- Add highlighted column to reviews table
-- Only one review can be highlighted at a time
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS highlighted BOOLEAN DEFAULT FALSE;

-- Index for quick lookup of the highlighted review
CREATE INDEX IF NOT EXISTS idx_reviews_highlighted ON reviews (highlighted) WHERE highlighted = TRUE;
