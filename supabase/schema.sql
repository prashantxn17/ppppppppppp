-- CampusNotes: Smart College Learning & Resource Sharing Platform
-- Complete PostgreSQL + Supabase Schema with Relationships, Triggers, Storage & Row Level Security (RLS)

-- 1. Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Colleges lookup table
CREATE TABLE IF NOT EXISTS public.colleges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  short_code TEXT NOT NULL,
  city TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Student & Admin Profiles (linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  college TEXT NOT NULL DEFAULT '',
  course TEXT NOT NULL DEFAULT 'B.Tech',
  branch TEXT NOT NULL DEFAULT 'Computer Science',
  semester INTEGER NOT NULL DEFAULT 1 CHECK (semester BETWEEN 1 AND 10),
  bio TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Subjects catalog
CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  course TEXT NOT NULL,
  branch TEXT NOT NULL,
  semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 10),
  UNIQUE (code, branch)
);

-- 5. Study Resources (Notes, Assignments, PYQs, Practical Files)
CREATE TABLE IF NOT EXISTS public.resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  subject TEXT NOT NULL,
  subject_code TEXT DEFAULT '',
  category TEXT NOT NULL CHECK (category IN ('Notes', 'Assignments', 'PYQs', 'Practical Files')),
  college TEXT NOT NULL,
  course TEXT NOT NULL,
  branch TEXT NOT NULL,
  semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 10),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  file_type TEXT NOT NULL DEFAULT 'application/pdf',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  downloads_count INTEGER NOT NULL DEFAULT 0,
  avg_rating NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  reviews_count INTEGER NOT NULL DEFAULT 0,
  uploader_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Bookmarks
CREATE TABLE IF NOT EXISTS public.bookmarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  resource_id UUID NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, resource_id)
);

-- 7. Download History Records
CREATE TABLE IF NOT EXISTS public.downloads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  resource_id UUID NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  downloaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Resource Ratings & Reviews
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resource_id UUID NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (resource_id, user_id)
);

-- 9. Inappropriate Content Reports
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resource_id UUID NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  details TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast search & filtering
CREATE INDEX IF NOT EXISTS idx_resources_status ON public.resources(status);
CREATE INDEX IF NOT EXISTS idx_resources_filters ON public.resources(college, course, branch, semester, category);
CREATE INDEX IF NOT EXISTS idx_resources_uploader ON public.resources(uploader_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON public.bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_downloads_user ON public.downloads(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read);

-- Triggers: Auto-create profile on Supabase Auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, college, course, branch, semester)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'college', 'National Institute of Technology'),
    COALESCE(NEW.raw_user_meta_data->>'course', 'B.Tech'),
    COALESCE(NEW.raw_user_meta_data->>'branch', 'Computer Science'),
    COALESCE((NEW.raw_user_meta_data->>'semester')::INTEGER, 1)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger: Increment download counter when a download row is inserted
CREATE OR REPLACE FUNCTION public.increment_download_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.resources
  SET downloads_count = downloads_count + 1
  WHERE id = NEW.resource_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_download_inserted ON public.downloads;
CREATE TRIGGER on_download_inserted
  AFTER INSERT ON public.downloads
  FOR EACH ROW EXECUTE FUNCTION public.increment_download_count();

-- Trigger: Recalculate resource average rating on review changes
CREATE OR REPLACE FUNCTION public.recalculate_resource_rating()
RETURNS TRIGGER AS $$
DECLARE
  target_resource UUID;
BEGIN
  target_resource := COALESCE(NEW.resource_id, OLD.resource_id);
  UPDATE public.resources
  SET
    avg_rating = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM public.reviews WHERE resource_id = target_resource), 0),
    reviews_count = (SELECT COUNT(*) FROM public.reviews WHERE resource_id = target_resource)
  WHERE id = target_resource;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_review_change ON public.reviews;
CREATE TRIGGER on_review_change
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.recalculate_resource_rating();

-- Helper function to check admin role safely in RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Colleges & Subjects: Readable by everyone, writable by admins
CREATE POLICY "Colleges readable by all" ON public.colleges FOR SELECT USING (TRUE);
CREATE POLICY "Colleges managed by admin" ON public.colleges FOR ALL USING (public.is_admin());

CREATE POLICY "Subjects readable by all" ON public.subjects FOR SELECT USING (TRUE);
CREATE POLICY "Subjects managed by admin" ON public.subjects FOR ALL USING (public.is_admin());

-- Profiles: Anyone signed in can read basic profiles; users update own; admins manage all
CREATE POLICY "Profiles viewable by authenticated users" ON public.profiles FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins can manage all profiles" ON public.profiles FOR ALL USING (public.is_admin());

-- Resources: Approved visible to all; own pending/rejected visible to uploader; admins see all
CREATE POLICY "Approved resources are viewable" ON public.resources FOR SELECT
  USING (status = 'approved' OR uploader_id = auth.uid() OR public.is_admin());
CREATE POLICY "Authenticated users can upload resources" ON public.resources FOR INSERT
  WITH CHECK (auth.uid() = uploader_id);
CREATE POLICY "Uploaders and admins can update resources" ON public.resources FOR UPDATE
  USING (uploader_id = auth.uid() OR public.is_admin());
CREATE POLICY "Uploaders and admins can delete resources" ON public.resources FOR DELETE
  USING (uploader_id = auth.uid() OR public.is_admin());

-- Bookmarks: Strictly private to owner
CREATE POLICY "Users manage own bookmarks" ON public.bookmarks FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Downloads: Users read/insert own; admins read all
CREATE POLICY "Users read own downloads" ON public.downloads FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users log own downloads" ON public.downloads FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Reviews: Publicly readable; users manage own reviews
CREATE POLICY "Reviews readable by all" ON public.reviews FOR SELECT USING (TRUE);
CREATE POLICY "Users write own reviews" ON public.reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own reviews" ON public.reviews FOR UPDATE
  USING (auth.uid() = user_id);
CREATE POLICY "Users or admins delete reviews" ON public.reviews FOR DELETE
  USING (auth.uid() = user_id OR public.is_admin());

-- Reports: Users can file reports; admins view and resolve all
CREATE POLICY "Users can create reports" ON public.reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);
CREATE POLICY "Admins and reporters read reports" ON public.reports FOR SELECT
  USING (auth.uid() = reporter_id OR public.is_admin());
CREATE POLICY "Admins manage reports" ON public.reports FOR UPDATE
  USING (public.is_admin());

-- Notifications: Private to recipient
CREATE POLICY "Users read and update own notifications" ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);
CREATE POLICY "Users update own notifications" ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);
CREATE POLICY "Admins can insert notifications" ON public.notifications FOR INSERT
  WITH CHECK (public.is_admin() OR auth.uid() = user_id);

-- Storage Bucket for Study Materials
INSERT INTO storage.buckets (id, name, public)
VALUES ('study-materials', 'study-materials', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access for study materials"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'study-materials');

CREATE POLICY "Authenticated upload access for study materials"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'study-materials' AND auth.role() = 'authenticated');

CREATE POLICY "Owners and admins can delete study materials"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'study-materials' AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin()));

-- Seed sample colleges
INSERT INTO public.colleges (name, short_code, city) VALUES
  ('National Institute of Technology', 'NIT', 'Trichy'),
  ('Delhi Technological University', 'DTU', 'New Delhi'),
  ('Vellore Institute of Technology', 'VIT', 'Vellore'),
  ('College of Engineering Pune', 'COEP', 'Pune')
ON CONFLICT (name) DO NOTHING;
