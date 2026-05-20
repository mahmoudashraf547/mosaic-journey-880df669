
-- Editable content store (single doc keyed by 'default')
CREATE TABLE public.portfolio_content (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.portfolio_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read content" ON public.portfolio_content FOR SELECT USING (true);
CREATE POLICY "public write content" ON public.portfolio_content FOR INSERT WITH CHECK (true);
CREATE POLICY "public update content" ON public.portfolio_content FOR UPDATE USING (true) WITH CHECK (true);

-- Uploaded files metadata
CREATE TABLE public.portfolio_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key TEXT NOT NULL,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  url TEXT NOT NULL,
  mime TEXT,
  size BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.portfolio_files ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read files" ON public.portfolio_files FOR SELECT USING (true);
CREATE POLICY "public insert files" ON public.portfolio_files FOR INSERT WITH CHECK (true);
CREATE POLICY "public delete files" ON public.portfolio_files FOR DELETE USING (true);
CREATE INDEX portfolio_files_section_idx ON public.portfolio_files(section_key);

-- Contact messages
CREATE TABLE public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public insert messages" ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "public read messages" ON public.contact_messages FOR SELECT USING (true);

-- Public storage bucket for portfolio files
INSERT INTO storage.buckets (id, name, public) VALUES ('portfolio', 'portfolio', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read portfolio bucket" ON storage.objects FOR SELECT USING (bucket_id = 'portfolio');
CREATE POLICY "Public upload portfolio bucket" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'portfolio');
CREATE POLICY "Public delete portfolio bucket" ON storage.objects FOR DELETE USING (bucket_id = 'portfolio');
