-- Contact form submissions table
CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- RLS: anyone can insert, only authenticated users can read
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone_can_insert_contact" ON public.contact_submissions
  FOR INSERT WITH CHECK (true);

CREATE POLICY "authenticated_can_read_contact" ON public.contact_submissions
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_can_update_contact" ON public.contact_submissions
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE INDEX idx_contact_created ON public.contact_submissions(created_at DESC);
CREATE INDEX idx_contact_read ON public.contact_submissions(read);
