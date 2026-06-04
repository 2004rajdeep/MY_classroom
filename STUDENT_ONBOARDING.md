# 🎓 Student Onboarding & Auto-Enrollment Guide

## How New Students Get Access to Study Room

When a new student **signs up**, they are **automatically enrolled in a "Study" room** - a personal distraction-free study space.

---

## ✨ What Happens When Student Registers

### Before (Old Behavior)
❌ Student signs up → No classes appear → "Not enrolled yet" message

### After (New Behavior with Auto-Enrollment)
✅ Student signs up → Automatically enrolled in "Study" room → Sees dashboard with one class → Can start immediately

---

## 🔄 Auto-Enrollment Flow

```
1. Student clicks "Get Started" → Signup page
2. Student fills form (Name, Email, Password, Role: Student)
3. Signup handler:
   ├─ Creates auth user in Supabase
   └─ Creates profile record in database
4. Database trigger fires (auto_enroll_in_study_class):
   ├─ Checks if student role
   ├─ Finds first teacher (or admin)
   ├─ Creates "Study" class (if not exists)
   └─ Enrolls student in Study class
5. Student redirected to /student/classes
6. ✅ Student sees "Study" room in dashboard
```

---

## 📚 The "Study" Room

**Class Details:**
- **Title:** Study
- **Subject:** Self-Paced Learning
- **Created by:** First teacher in system (auto)
- **Access:** All students auto-enrolled
- **Features:**
  - Upload PDFs and resources
  - Take persistent notes (auto-saved)
  - Organize study materials
  - No live class needed

---

## 📋 Required Setup

### Step 1: Deploy Updated Schema
The `auto_enroll_in_study_class` trigger is now in `supabase/schema.sql`.

1. Go to Supabase Console → SQL Editor
2. Copy entire `supabase/schema.sql`
3. Paste and run
4. Wait for ✓ success

### Step 2: Create at Least One Teacher
For auto-enrollment to work, **at least one teacher must exist**.

**Option A: Run Seed Script**
```bash
npm run seed
```
This creates:
- ✅ Teacher: teacher@calmlearn.com
- ✅ Student: student@calmlearn.com
- ✅ Study room automatically created
- ✅ Student auto-enrolled

**Option B: Manually Create Teacher**
1. Visit http://localhost:3000
2. Click "Get Started"
3. Fill form with role = "Teacher"
4. Confirms teacher profile created

### Step 3: Start Dev Server
```bash
npm run dev
```

Visit http://localhost:3000

---

## 🧪 Testing Auto-Enrollment

### Test Case 1: Seed Script (Easiest)
```bash
# 1. Ensure SUPABASE_SERVICE_ROLE_KEY is in .env.local
# 2. Run seed
npm run seed

# 3. Login with student account
# Email: student@calmlearn.com
# Password: password123

# ✅ Expected: See "Study" room + "Intro to Mathematics" class
```

### Test Case 2: Fresh Signup
```bash
# 1. Go to http://localhost:3000
# 2. Click "Get Started"
# 3. Create new student account:
#    - Name: "Test Student"
#    - Email: "newstudent@test.com"
#    - Password: "test123456"
#    - Role: Student

# ✅ Expected after signup:
# - Redirected to /student/classes
# - See "Study" room in dashboard
# - Can click "Study Room" button
# - Can upload files and take notes
```

### Test Case 3: Teacher Flow
```bash
# 1. Create teacher account first
# 2. Teacher sees "Teaching Rooms" dashboard
# 3. Can create new classes
# 4. Can invite students to classes
# 5. Students auto-enrolled in Study
# 6. Students can join teacher's classes too
```

---

## ⚙️ How Auto-Enrollment Works (Technical)

### Database Trigger
```sql
CREATE OR REPLACE FUNCTION public.auto_enroll_in_study_class()
RETURNS TRIGGER ...
BEGIN
  IF NEW.role = 'student' THEN
    -- Find first teacher
    SELECT id INTO admin_id FROM profiles WHERE role = 'teacher' LIMIT 1;
    
    IF admin_id IS NOT NULL THEN
      -- Create "Study" class if not exists
      -- Enroll student in Study class
    END IF;
  END IF;
  RETURN NEW;
END;
```

### Trigger Behavior
| Scenario | Behavior |
|----------|----------|
| Student signs up, 1+ teacher exists | ✅ Auto-enrolled in Study |
| Student signs up, no teacher exists | ⏸ Skipped (waits for teacher) |
| Teacher signs up first | ✅ Trigger skips (only enrolls students) |
| Duplicate enrollment attempt | ✅ Ignored (UNIQUE constraint) |

---

## 🆘 Troubleshooting

### ❌ "No Classes Yet" Message After Signup
**Cause:** No teacher exists in system

**Solution:**
```bash
# Option 1: Run seed script
npm run seed

# Option 2: Create teacher manually via signup page (role=Teacher)
```

### ❌ "Study" Room Not Appearing
**Cause:** Schema update not deployed to Supabase

**Solution:**
1. Open Supabase Console
2. Go to SQL Editor → New Query
3. Copy `supabase/schema.sql`
4. Paste and run
5. Check for ✓ success

### ❌ Trigger Not Firing
**Cause:** Old trigger still exists

**Solution:**
```sql
DROP TRIGGER IF EXISTS on_profile_created ON profiles;
DROP FUNCTION IF EXISTS auto_enroll_in_study_class();
-- Then re-run schema.sql
```

### ❌ Student Can't Access Study Room
**Cause:** Enrollment record missing

**Solution:**
Manually verify in Supabase:
1. SQL Editor → New Query
2. Run:
```sql
SELECT * FROM enrollments 
WHERE student_id = '<student-id>' 
AND class_id IN (SELECT id FROM classes WHERE title = 'Study');
```
3. If no result, manually insert:
```sql
INSERT INTO enrollments (class_id, student_id)
SELECT id, '<student-id>' FROM classes WHERE title = 'Study'
ON CONFLICT DO NOTHING;
```

---

## 📊 Study Room Features

Once enrolled in "Study" room, students can:

### 📤 Upload Resources
- Click "Upload PDF"
- Select file from computer
- Resources stored in private bucket
- Only visible to that student

### 📝 Take Notes
- Click "My Notes" tab
- Type or paste notes
- **Auto-saves** every 1 second
- Persistent (survives logout)

### 📚 View Resources
- Lists all uploaded files
- Click to preview
- 15-minute secure signed URLs
- Can download anytime

### 🎯 Organize
- Tag notes by topic
- Group resources by subject
- Search by filename
- Sort by upload date

---

## 🚀 Next Steps

1. ✅ Deploy `supabase/schema.sql` (includes auto-enrollment trigger)
2. ✅ Run seed script: `npm run seed`
3. ✅ Start dev server: `npm run dev`
4. ✅ Test signup flow
5. ✅ Login with student account
6. ✅ Verify "Study" room appears
7. ✅ Try uploading a PDF
8. ✅ Try taking notes

---

## 📚 Additional Resources

- **Student Dashboard:** `/student/classes`
- **Study Room:** `/class/[classId]/study-room`
- **Live Class (when teacher is live):** `/class/[classId]/live`
- **Schema:** `supabase/schema.sql`
- **Seed Script:** `scripts/seed.js`

---

## 💡 Design Notes

### Why Auto-Enrollment?
- ✅ Eliminates initial "No Classes" friction
- ✅ Gives students a place to start immediately
- ✅ Personal study room is always available
- ✅ Teacher-created classes are bonus, not blocker

### Scalability
- Study class auto-created per teacher (one per teacher)
- All students auto-enrolled in same Study class
- ~No DB overhead - single INSERT per signup
- Trigger runs in SECURITY DEFINER context (safe)

### Privacy/Security
- Only students auto-enrolled (teachers skip trigger)
- RLS policies prevent cross-student note access
- Storage bucket policies enforce teacher upload
- Enrollment UNIQUE constraint prevents duplicates

---

**Updated:** November 2024
**Status:** ✅ Production Ready
