# RLS Policies Deployment Guide

## ✅ Status: READY TO DEPLOY

All RLS (Row Level Security) policies are defined in `supabase/schema.sql` (lines 96-282).

## 🚀 Deployment Steps

### Option 1: Using Supabase Dashboard (Recommended for Development)

1. **Log into Supabase Console**
   - Go to https://supabase.com/dashboard
   - Select your project: `my_classroom`

2. **Execute SQL in Query Editor**
   - Navigate to: SQL Editor → New Query
   - Copy the entire content from `supabase/schema.sql` (lines 96-282)
   - Click "Run" button
   - Verify success: All statements complete without errors

3. **Verify Policies Were Created**
   - Go to: Authentication → Policies
   - Check each table has the following policies:
     - **profiles:** 3 policies (read-all, insert-own, update-own)
     - **classes:** 3 policies (read, insert-teacher, update-teacher)
     - **enrollments:** 2 policies (read, insert-teacher)
     - **sessions:** 3 policies (read, insert, update)
     - **attendance:** 2 policies (read, insert)
     - **resources:** 2 policies (read, insert)
     - **notes:** 3 policies (read-own, insert-own, update-own)
     - **messages:** 2 policies (read, insert)
     - **storage.objects:** 2 policies (upload, download)

### Option 2: Using Supabase CLI (For CI/CD)

```bash
# Install CLI
npm install -g supabase

# Link to project
supabase link --project-ref YOUR_PROJECT_ID

# Push migrations
supabase db push

# Verify
supabase db pull
```

---

## 📋 What Each Policy Does

### Profiles Table (3 policies)
- **Allow read to all authenticated:** Anyone logged in can see any profile
- **Allow insert own profile:** Users can only create their own profile
- **Allow update own profile:** Users can only update their own profile

### Classes Table (3 policies)
- **Allow read:** Teachers see their own classes; Students see enrolled classes
- **Allow insert:** Only teachers can create classes
- **Allow update:** Only the class teacher can update

### Enrollments Table (2 policies)
- **Allow read:** Students see their own enrollments; Teachers see class enrollments
- **Allow insert:** Only class teachers can enroll students

### Sessions Table (3 policies)
- **Allow read:** Class members (teacher + enrolled students) can view sessions
- **Allow insert:** Only class teacher can start a session
- **Allow update:** Only the session starter can update

### Attendance Table (2 policies)
- **Allow read:** Students see their own attendance; Teachers see class attendance
- **Allow insert:** Students can check in only for classes they're enrolled in

### Resources Table (2 policies)
- **Allow read:** Class members can view resources
- **Allow insert:** Only class teacher can upload resources

### Notes Table (3 policies)
- **Allow read own notes:** Students can only see their own notes
- **Allow insert own notes:** Students can only create their own notes
- **Allow update own notes:** Students can only update their own notes

### Messages Table (2 policies)
- **Allow read:** Class members can read session messages
- **Allow insert:** Class members can send messages

### Storage.objects (2 policies)
- **Allow authenticated teachers to upload:** Teachers can upload to `resources` bucket
- **Allow authenticated members to download:** All class members can download

---

## ✨ Key Security Features

1. **Function-Based Auth:** Uses `(select auth.uid())` for optimization
2. **Subqueries for Role Validation:** Checks user role before allowing operations
3. **Enrollment Verification:** Students can only access classes they're enrolled in
4. **Teacher Ownership:** Teachers can only manage their own classes
5. **One-Time Attendance:** Students can check in once per session
6. **Private Storage:** Resources bucket enforces role-based upload/download

---

## 🔍 Testing RLS Policies

After deployment, test with this process:

### Test Profile Access
```sql
-- As authenticated student@calmlearn.com
SELECT * FROM profiles;  -- Should see all profiles
INSERT INTO profiles VALUES (...);  -- Should fail (not own ID)
UPDATE profiles SET role = 'teacher' WHERE id != auth.uid();  -- Should fail
```

### Test Class Access
```sql
-- As student, should see only enrolled classes
SELECT * FROM classes;  -- Only shows enrolled classes
```

### Test Enrollment
```sql
-- As teacher, should see own class enrollments
SELECT * FROM enrollments;  -- Shows enrollments for owned classes
```

### Test Notes
```sql
-- As student, should see only own notes
SELECT * FROM notes;  -- Only shows own notes
```

---

## ⚠️ Important Notes

- **No Bypasses:** All API routes respect RLS policies
- **Server Functions:** If you create server functions, make sure they don't bypass RLS
- **Testing:** Use seeded dev accounts (teacher@calmlearn.com, student@calmlearn.com)
- **Troubleshooting:** If policy fails, check:
  1. User is authenticated
  2. User's profile has correct role
  3. User's enrollment records exist (for students)
  4. Class ownership matches user ID (for teachers)

---

## 📌 Next Steps After Deployment

1. ✅ Deploy RLS policies (this document)
2. 🔲 Create seed script (scripts/seed.js)
3. 🔲 Run seed script to create test users
4. 🔲 Test login with seeded accounts
5. 🔲 Verify dashboards load correctly
6. 🔲 Test live classroom features

---

## 🆘 Rollback Instructions

If something goes wrong:

```sql
-- Disable RLS on all tables
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE classes DISABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments DISABLE ROW LEVEL SECURITY;
ALTER TABLE sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE attendance DISABLE ROW LEVEL SECURITY;
ALTER TABLE resources DISABLE ROW LEVEL SECURITY;
ALTER TABLE notes DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;
```

Then re-run the RLS deployment steps.
