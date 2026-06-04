# 🚀 Calm LearnRoom Phase-1 MVP - Getting Started Guide

## ✅ What's Already Done

- ✅ Next.js 14+ project scaffolded with Tailwind CSS
- ✅ Supabase @supabase/ssr integration
- ✅ Database schema with all tables created
- ✅ RLS policies defined (ready to deploy)
- ✅ Seed script created
- ✅ API route handlers scaffolded
- ✅ Auth pages scaffolded
- ✅ Build passing with TypeScript checks

---

## 📋 Quick Start (5 Steps)

### Step 1: Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
SUPABASE_URL=https://your-project.supabase.co
```

**Where to find these:**
- **NEXT_PUBLIC_SUPABASE_URL**: Supabase Dashboard → Settings → API Keys → Project URL
- **NEXT_PUBLIC_SUPABASE_ANON_KEY**: Supabase Dashboard → Settings → API Keys → anon key
- **SUPABASE_SERVICE_ROLE_KEY**: Supabase Dashboard → Settings → API Keys → Service Role Key

⚠️ **IMPORTANT:** Service Role Key is sensitive. Only store in `.env.local` - never commit to git.

### Step 2: Deploy RLS Policies

Go to **Supabase Dashboard → SQL Editor** and run the SQL from `supabase/schema.sql` (lines 96-282):

```sql
-- Copy lines 96-282 from supabase/schema.sql
-- Paste into SQL Editor → Run
```

**Verify Success:**
- No errors in console
- Go to Authentication → Policies
- See 20 policies across all tables

See: `RLS_DEPLOYMENT_GUIDE.md` for detailed instructions

### Step 3: Create Test Users & Data

Run the seed script:

```bash
npm run seed
```

Output:
```
✅ SEED COMPLETE!

📋 Test Account Details:

Teacher Account:
  Email:    teacher@calmlearn.com
  Password: password123
  Role:     teacher

Student Account:
  Email:    student@calmlearn.com
  Password: password123
  Role:     student
```

### Step 4: Start Development Server

```bash
npm run dev
```

Opens: http://localhost:3000

### Step 5: Test the Flow

1. Navigate to http://localhost:3000/auth/login
2. Log in as **teacher@calmlearn.com** / **password123**
3. You should see: **Teacher Dashboard** → "Intro to Mathematics" class
4. Click **"Resource Study Room"**
5. Verify study room loads

Then test as student:
1. Logout (or use incognito)
2. Navigate to http://localhost:3000/auth/login
3. Log in as **student@calmlearn.com** / **password123**
4. You should see: **Student Dashboard** → "Intro to Mathematics" (enrolled)
5. Click **"Enter Study Room"**
6. Verify study room loads

---

## 📂 Project Structure

```
my_classroom/
├── src/
│   ├── app/
│   │   ├── auth/
│   │   │   ├── login/page.tsx          (Auth page)
│   │   │   └── signup/page.tsx         (Auth page)
│   │   ├── student/
│   │   │   └── classes/page.tsx        (Student dashboard)
│   │   ├── teacher/
│   │   │   └── classes/page.tsx        (Teacher dashboard)
│   │   ├── class/[classId]/
│   │   │   ├── study-room/page.tsx     (Study room)
│   │   │   └── live/page.tsx           (Live classroom)
│   │   ├── api/
│   │   │   ├── chat/route.ts           (Doubts polling)
│   │   │   ├── session/route.ts        (Session status)
│   │   │   ├── attendance/route.ts     (Check-in)
│   │   │   ├── notes/route.ts          (Autosave notes)
│   │   │   └── resources/
│   │   │       └── sign-url/route.ts   (PDF signed URLs)
│   │   ├── nextec/                     (Landing page)
│   │   ├── middleware.ts               (Auth middleware)
│   │   └── layout.tsx                  (Root layout)
│   ├── utils/
│   │   └── supabase/
│   │       ├── client.ts               (Browser client)
│   │       ├── server.ts               (Server client)
│   │       └── middleware.ts           (Session refresh)
│   ├── components/                     (React components)
│   └── app/
│       ├── globals.css                 (Tailwind CSS)
│       └── layout.tsx                  (Root layout)
├── scripts/
│   └── seed.js                         (Development seed)
├── supabase/
│   └── schema.sql                      (Database schema)
├── .env.example                        (Environment template)
├── .env.local                          (Local secrets - not committed)
├── package.json                        (Dependencies)
└── tsconfig.json                       (TypeScript config)
```

---

## 🎯 Current Implementation Status

### ✅ Complete (0%)
- Build passes
- Project structure
- Database schema
- RLS policies (ready to deploy)
- Seed script
- API handlers (scaffolded)

### 🔄 In Progress (0%)
- Auth pages (login/signup)
- Teacher dashboard
- Student dashboard

### ⏳ Pending (100%)
- Study room features
- Notes autosave
- Resource upload
- Live polling
- Nextec landing page

---

## 🔌 API Routes Reference

All routes are protected by:
1. **Middleware:** Checks auth presence
2. **Server Page:** Validates role + class membership

### 1. POST /api/chat
**Submit a doubt message**
```javascript
const response = await fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    sessionId: '...',
    classId: '...',
    messageText: 'My doubt about...'
  })
});
const { message } = await response.json();
```

### 2. GET /api/session
**Poll for active session**
```javascript
const response = await fetch('/api/session?classId=...');
const { data } = await response.json(); // Returns sessions or []
```

### 3. POST /api/attendance
**Student check-in**
```javascript
const response = await fetch('/api/attendance', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    sessionId: '...',
    classId: '...'
  })
});
```

### 4. POST /api/notes
**Autosave study notes**
```javascript
const response = await fetch('/api/notes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    classId: '...',
    content: 'My notes...'
  })
});
```

### 5. GET /api/resources/sign-url
**Get PDF download link**
```javascript
const response = await fetch(`/api/resources/sign-url?classId=...&resourceId=...`);
const { signedUrl } = await response.json(); // 15-minute bearer link
```

---

## 🐛 Troubleshooting

### "Cannot find module '@supabase/ssr'"
Run: `npm install`

### "Missing environment variables"
Check `.env.local` has all required keys (see Step 1)

### "Policy violation" error
- Ensure RLS policies deployed to Supabase
- Verify user has correct role in profiles table
- Check student has enrollment record

### "User not found" error after login
- Run seed script again: `npm run seed`
- Check profiles table in Supabase

### Server component errors with createClient()
- All server uses: `const supabase = await createClient();`
- All client uses: `const supabase = createClient();`

---

## 📚 Documentation Files

- **RLS_DEPLOYMENT_GUIDE.md** - Detailed RLS policy deployment
- **Final Corrected Implementation Plan** - Full technical specification
- **supabase/schema.sql** - Database schema (lines 96-282 = RLS policies)

---

## 🚦 Next Development Steps

### Immediate (Today)
1. ✅ Fix build issues
2. ✅ Create seed script
3. 🔲 Deploy RLS policies
4. 🔲 Run seed script
5. 🔲 Test login flow

### Short-term (This Week)
6. 🔲 Complete auth pages
7. 🔲 Complete dashboards
8. 🔲 Test role-based access

### Medium-term (Next Week)
9. 🔲 Study room features
10. 🔲 Notes autosave
11. 🔲 Resource upload
12. 🔲 Live polling

### Future (Phase-2+)
13. 🔲 Nextec landing page
14. 🔲 Teacher session controls
15. 🔲 Advanced features

---

## 💡 Development Tips

### Local Testing Checklist
- [ ] Seed script runs without errors
- [ ] Login works for both teacher and student
- [ ] Teacher sees own classes
- [ ] Student sees enrolled classes
- [ ] Study room loads
- [ ] Logout works

### Before Committing
- [ ] `npm run build` passes
- [ ] `npm run lint` passes
- [ ] No console errors
- [ ] `.env.local` NOT committed

### Git Workflow
```bash
# Create feature branch
git checkout -b feature/study-room

# Make changes and test
npm run dev

# Build and lint
npm run build && npm run lint

# Commit (don't include .env.local)
git add .
git commit -m "feat: add study room features"

# Push and create PR
git push origin feature/study-room
```

---

## 🆘 Need Help?

1. Check this guide first
2. Read `RLS_DEPLOYMENT_GUIDE.md` for policy questions
3. Check database schema in `supabase/schema.sql`
4. Review API route implementations in `src/app/api/`
5. Check implementation plan document for architecture

---

## ✨ Success Criteria

**Phase-1 MVP is complete when:**

✅ Build passes
✅ Users can log in with email/password
✅ Role-based redirects work
✅ Teachers see their classes
✅ Students see enrolled classes
✅ Study room page loads
✅ Notes autosave
✅ PDFs can be uploaded and viewed
✅ Chat polling works
✅ Attendance checking works
✅ All RLS policies enforced
✅ No console errors

---

Generated: May 29, 2026
Status: Development Phase-1 MVP
