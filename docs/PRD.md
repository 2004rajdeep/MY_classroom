# Product Requirements Document (PRD) - Calm LearnRoom

## 1. Product Title
**Calm LearnRoom**

---

## 2. Product Vision
To build a quiet, distraction-free, and beginner-first digital learning environment. Unlike generic Learning Management Systems (LMS) that overload users with dense dashboards, heavy configuration panels, and complex analytics, Calm LearnRoom operates with single-purpose screens, high visual clarity, and low cognitive noise. It is designed specifically for school/college students, rural communities, first-time learners, and users with intermittent internet access.

---

## 3. Problem Statement
Modern educational platforms have become heavily bloated with intrusive tracking, AI chatbots, competitive gamification, and excessive SaaS telemetry. This creates significant technical barriers for:
1. First-time or digitally illiterate users who find dense interfaces overwhelming.
2. Learners on slow, cellular, or intermittent rural connections where heavy real-time WebSockets fail.
3. Privacy-conscious teachers who refuse invasive screen tracking and facial recognition tools.

---

## 4. Phase-1 MVP Goals
- Deliver a working credentials-based authentication system with strict role redirection.
- Build clean Student and Teacher dashboard routes displaying courses in static card layouts.
- Implement an interactive Live Classroom featuring manual student attendance logging and real-time short-polling doubt text chats.
- Implement a peaceful Study Room containing teacher-managed PDF uploads, student-private study notes that autosave with a 1000ms debounce, and a visual placeholder for future AI tools.

---

## 5. Out of Scope (Phase-2 Traps)
- Real-time WebRTC audio/video conferencing or screen sharing.
- Actual AI Tutor processing or natural language answering engines (mocked/offline in Phase-1).
- Live whiteboard canvas drawings.
- Advanced teacher grading metrics or administrative billing setups.

---

## 6. User Personas
### 🧑‍🎓 Student: Sam
- **Background:** High school student in a rural town with a mobile 3G/4G connection.
- **Pain Point:** Finds bloated platforms heavy to load and confusing to navigate.
- **Goal:** Open his classroom, mark himself present, ask questions, and read study guides quietly.

### 🧑‍🏫 Teacher: Jane
- **Background:** Dedicated college lecturer seeking a secure classroom portal.
- **Pain Point:** Hates complex software setup and invasive tracking metrics.
- **Goal:** Share PDFs, start a live doubts session, review student questions, and see who is present.

---

## 7. Key User Stories
- **Auth:** As a student/teacher, I want to sign up or sign in securely so that I can access my class materials.
- **Role Routing:** As a user logging in, I want the system to automatically load my role from the database and route me to `/student/classes` or `/teacher/classes` without manual selection.
- **Attendance:** As a student in a live class, I want to manually check-in present with a single click so that my teacher knows I am online.
- **Doubt Chat:** As a student, I want to send text doubt messages during a live session, and as a teacher, I want to read and reply to them in a consolidated feed.
- **Study Room:** As a student, I want to select a course material PDF, read it securely inside the browser, and take cloud-autosaved notes.

---

## 8. Screen List & Technical Routes

All dynamic routes use the valid Next.js dynamic routing square bracket directories:
- `/` - Public Landing and entry Welcome screen.
- `/auth/login` - Simple credentials-based login.
- `/auth/signup` - Role-selection credentials registration.
- `/student/classes` - Student course cards dashboard.
- `/teacher/classes` - Teacher managed courses dashboard.
- `/class/[classId]/live` - Session attendance and live doubts poller.
- `/class/[classId]/study-room` - PDF previewer, student-private debounced notes, AI Tutor placeholder.
- `/nextec` - Completely isolated retro brutalist 8-bit digital agency mockup.

---

## 9. Relational Data Model (Supabase PostgreSQL)

```
profiles (id references auth.users)
 ├── full_name (text)
 └── role (user_role enum: 'student', 'teacher')

classes (teacher_id references profiles)
 ├── title (text)
 ├── subject (text)
 └── description (text)

enrollments (class_id references classes, student_id references profiles)
 └── UNIQUE(class_id, student_id)

sessions (class_id references classes, started_by references profiles)
 ├── status (text check IN ('live', 'ended'))
 ├── started_at (timestamp)
 └── ended_at (timestamp)

attendance (session_id references sessions, student_id references profiles)
 └── UNIQUE(session_id, student_id)

resources (class_id references classes, uploaded_by references profiles)
 ├── title (text)
 └── file_path (text in private bucket)

notes (class_id references classes, student_id references profiles)
 ├── content (text)
 └── UNIQUE(class_id, student_id)

messages (session_id references sessions, sender_id references profiles)
 └── message_text (text)
```

---

## 10. Security / RLS Approach
- **Auth Presence:** Middleware refreshes cookies and blocks unauthenticated users.
- **Authorization Guarding:** Next.js Server Pages/Layouts perform granular database role, ownership, and enrollment validation before returning private classroom content.
- **Granular Database RLS:** Enabled on all tables using `TO authenticated` and optimizing with `(select auth.uid())` subqueries. Explicit, separate `USING` and `WITH CHECK` statements secure insertions and modifications.
- **Private Storage signed URLs:** PDFs reside in a private `resources` bucket. Students generate temporary 15-minute secure **Signed URLs** acting as bearer tokens, only after their classroom enrollment is verified.

---

## 11. Technical Performance Optimization
To maximize query speeds on filtering, the following performance indexes are deployed:
- `classes(teacher_id)`
- `enrollments(class_id, student_id)`
- `sessions(class_id, status)`
- `attendance(session_id, student_id)`
- `notes(class_id, student_id)`
- `messages(session_id, created_at)`
- `resources(class_id)`
