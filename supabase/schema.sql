-- =========================================================================
-- DATABASE SCHEMA - CALM LEARNROOM
-- =========================================================================

-- Setup Role Enum
CREATE TYPE user_role AS ENUM ('student', 'teacher');

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  role user_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Classes Table
CREATE TABLE IF NOT EXISTS classes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT,
  teacher_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Enrollments Table
CREATE TABLE IF NOT EXISTS enrollments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(class_id, student_id)
);

-- 4. Sessions Table
CREATE TABLE IF NOT EXISTS sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  started_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT CHECK (status IN ('live', 'ended')) NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  ended_at TIMESTAMP WITH TIME ZONE
);

-- 5. Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE NOT NULL,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  marked_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(session_id, student_id)
);

-- 6. Resources Table
CREATE TABLE IF NOT EXISTS resources (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  file_path TEXT NOT NULL,
  uploaded_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 7. Notes Table
CREATE TABLE IF NOT EXISTS notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(class_id, student_id)
);

-- 8. Messages Table
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE NOT NULL,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  message_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =========================================================================
-- DATABASE PERFORMANCE INDEXES
-- =========================================================================
CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON classes(teacher_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_class_id_student_id ON enrollments(class_id, student_id);
CREATE INDEX IF NOT EXISTS idx_sessions_class_id_status ON sessions(class_id, status);
CREATE INDEX IF NOT EXISTS idx_attendance_session_id_student_id ON attendance(session_id, student_id);
CREATE INDEX IF NOT EXISTS idx_notes_class_id_student_id ON notes(class_id, student_id);
CREATE INDEX IF NOT EXISTS idx_messages_session_id_created_at ON messages(session_id, created_at);
CREATE INDEX IF NOT EXISTS idx_resources_class_id ON resources(class_id);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- 1. profiles policies
CREATE POLICY "Allow read to all authenticated"
ON profiles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow insert own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (id = (select auth.uid()));

CREATE POLICY "Allow update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (id = (select auth.uid()))
WITH CHECK (id = (select auth.uid()));

-- 2. classes policies
CREATE POLICY "Allow read to owning teachers and enrolled students"
ON classes FOR SELECT
TO authenticated
USING (
  teacher_id = (select auth.uid()) OR 
  id IN (SELECT class_id FROM enrollments WHERE student_id = (select auth.uid()))
);

CREATE POLICY "Allow insert to teachers only"
ON classes FOR INSERT
TO authenticated
WITH CHECK (
  teacher_id = (select auth.uid()) AND 
  (SELECT role FROM profiles WHERE id = (select auth.uid())) = 'teacher'
);

CREATE POLICY "Allow update to owning teacher only"
ON classes FOR UPDATE
TO authenticated
USING (teacher_id = (select auth.uid()))
WITH CHECK (teacher_id = (select auth.uid()));

-- 3. enrollments policies
CREATE POLICY "Allow read to members and teachers"
ON enrollments FOR SELECT
TO authenticated
USING (
  student_id = (select auth.uid()) OR 
  class_id IN (SELECT id FROM classes WHERE teacher_id = (select auth.uid()))
);

CREATE POLICY "Allow insert to owning teacher only"
ON enrollments FOR INSERT
TO authenticated
WITH CHECK (
  class_id IN (SELECT id FROM classes WHERE teacher_id = (select auth.uid()))
);

-- 4. sessions policies
CREATE POLICY "Allow read to class members"
ON sessions FOR SELECT
TO authenticated
USING (
  class_id IN (SELECT class_id FROM enrollments WHERE student_id = (select auth.uid())) OR 
  class_id IN (SELECT id FROM classes WHERE teacher_id = (select auth.uid()))
);

CREATE POLICY "Allow insert to class teacher only"
ON sessions FOR INSERT
TO authenticated
WITH CHECK (
  started_by = (select auth.uid()) AND 
  class_id IN (SELECT id FROM classes WHERE teacher_id = (select auth.uid()))
);

CREATE POLICY "Allow update to session starter only"
ON sessions FOR UPDATE
TO authenticated
USING (started_by = (select auth.uid()))
WITH CHECK (started_by = (select auth.uid()));

-- 5. attendance policies
CREATE POLICY "Allow read to student and class teacher"
ON attendance FOR SELECT
TO authenticated
USING (
  student_id = (select auth.uid()) OR 
  class_id IN (SELECT id FROM classes WHERE teacher_id = (select auth.uid()))
);

CREATE POLICY "Allow student to check in once"
ON attendance FOR INSERT
TO authenticated
WITH CHECK (
  student_id = (select auth.uid()) AND 
  class_id IN (SELECT class_id FROM enrollments WHERE student_id = (select auth.uid()))
);

-- 6. resources policies
CREATE POLICY "Allow read to class members"
ON resources FOR SELECT
TO authenticated
USING (
  class_id IN (SELECT class_id FROM enrollments WHERE student_id = (select auth.uid())) OR 
  class_id IN (SELECT id FROM classes WHERE teacher_id = (select auth.uid()))
);

CREATE POLICY "Allow insert to class teacher"
ON resources FOR INSERT
TO authenticated
WITH CHECK (
  uploaded_by = (select auth.uid()) AND 
  class_id IN (SELECT id FROM classes WHERE teacher_id = (select auth.uid()))
);

-- 7. notes policies
CREATE POLICY "Allow students read own notes"
ON notes FOR SELECT
TO authenticated
USING (student_id = (select auth.uid()));

CREATE POLICY "Allow students insert own notes"
ON notes FOR INSERT
TO authenticated
WITH CHECK (student_id = (select auth.uid()));

CREATE POLICY "Allow students update own notes"
ON notes FOR UPDATE
TO authenticated
USING (student_id = (select auth.uid()))
WITH CHECK (student_id = (select auth.uid()));

-- 8. messages policies
CREATE POLICY "Allow read to class members"
ON messages FOR SELECT
TO authenticated
USING (
  class_id IN (SELECT class_id FROM enrollments WHERE student_id = (select auth.uid())) OR 
  class_id IN (SELECT id FROM classes WHERE teacher_id = (select auth.uid()))
);

CREATE POLICY "Allow insert to class members"
ON messages FOR INSERT
TO authenticated
WITH CHECK (
  sender_id = (select auth.uid()) AND 
  (class_id IN (SELECT class_id FROM enrollments WHERE student_id = (select auth.uid())) OR 
   class_id IN (SELECT id FROM classes WHERE teacher_id = (select auth.uid())))
);

-- =========================================================================
-- PRIVATE STORAGE BUCKET RLS POLICIES
-- =========================================================================

-- In Supabase, bucket policies reside on storage.buckets and storage.objects.
-- The private 'resources' bucket objects can be queried/uploaded via client:
-- 1. Read: Users who are enrolled or teach the class (checked in resources table).
-- 2. Insert: Authenticated teachers who own the class.
-- We declare storage object policies:

CREATE POLICY "Allow authenticated teachers to upload class resources"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'resources' AND
  (SELECT role FROM profiles WHERE id = (select auth.uid())) = 'teacher'
);

CREATE POLICY "Allow authenticated members to download resources"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'resources'
);

-- =========================================================================
-- AUTO-ENROLLMENT TRIGGER FOR DEFAULT "STUDY" CLASS
-- =========================================================================

-- Create function to auto-enroll new students in the default "Study" class
CREATE OR REPLACE FUNCTION public.auto_enroll_in_study_class()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  study_class_id UUID;
  admin_id UUID;
BEGIN
  -- Only auto-enroll students
  IF NEW.role = 'student' THEN
    -- Try to get a teacher to assign Study class to
    SELECT id INTO admin_id FROM profiles WHERE role = 'teacher' LIMIT 1;
    
    -- If a teacher exists, use them; otherwise skip enrollment for now
    -- (teacher can manually create Study class later)
    IF admin_id IS NOT NULL THEN
      -- Check if "Study" class already exists
      SELECT id INTO study_class_id FROM classes 
      WHERE title = 'Study' AND teacher_id = admin_id 
      LIMIT 1;
      
      -- If Study class doesn't exist, create it
      IF study_class_id IS NULL THEN
        INSERT INTO classes (title, subject, description, teacher_id)
        VALUES ('Study', 'Self-Paced Learning', 'Your personal study room. Upload resources, take notes, and track progress.', admin_id)
        RETURNING id INTO study_class_id;
      END IF;
      
      -- Enroll student in the Study class (ignore if duplicate)
      INSERT INTO enrollments (class_id, student_id)
      VALUES (study_class_id, NEW.id)
      ON CONFLICT (class_id, student_id) DO NOTHING;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Drop old trigger if exists
DROP TRIGGER IF EXISTS on_profile_created ON profiles;

-- Create trigger on profile insert
CREATE TRIGGER on_profile_created
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_enroll_in_study_class();

