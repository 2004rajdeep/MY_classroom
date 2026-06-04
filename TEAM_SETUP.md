# 🤝 Team Setup Instructions

## For Teammates - Get Started in 5 Minutes

### Option 1: Access Live Demo (No Installation)

**Easiest - Just visit:**
```
https://my_classroom-YOUR_USERNAME.vercel.app
```

Then:
1. Click "Get Started"
2. Create an account
3. Start using immediately ✅

### Option 2: Clone & Run Locally (For Developers)

#### Prerequisites
- Node.js 18+ installed ([download](https://nodejs.org/))
- Git installed ([download](https://git-scm.com/))
- Terminal/Command Prompt

#### Setup (5 minutes)

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/my_classroom.git
cd my_classroom

# 2. Install dependencies
npm install

# 3. Create .env.local file
# Ask your team lead for these values:
# - NEXT_PUBLIC_SUPABASE_URL
# - NEXT_PUBLIC_SUPABASE_ANON_KEY
# - SUPABASE_SERVICE_ROLE_KEY

# 4. Start development server
npm run dev

# 5. Open browser
# Visit: http://localhost:3000
```

### Test Accounts (For Development)

Use these to test quickly:

```
Teacher Login:
- Email: teacher@calmlearn.com
- Password: password123

Student Login:
- Email: student@calmlearn.com
- Password: password123
```

---

## Common Tasks

### Create a New Account
1. Go to http://localhost:3000 (or production URL)
2. Click "Get Started"
3. Fill signup form with your details
4. Click "Create Account"
5. You're in! 🎉

### Upload a Study File
1. Login as student
2. Click on "Study Room"
3. Click "Upload PDF" button
4. Select a PDF from your computer
5. It appears in resources list

### Take Notes
1. In Study Room
2. Click "My Notes" tab
3. Type or paste notes
4. Auto-saves every 1 second ✅
5. Notes persist across sessions

### Join a Live Class
1. Wait for teacher to start class
2. "● LIVE" indicator appears on class card
3. Click "Join Live"
4. Mark yourself present
5. Chat with teacher and classmates

---

## Troubleshooting

### ❌ "Cannot find node_modules"
```bash
npm install
```

### ❌ "Port 3000 already in use"
```bash
# Try different port
npm run dev -- -p 3001
# Then visit: http://localhost:3001
```

### ❌ "Signup fails"
- Check internet connection
- Verify credentials in .env.local
- Ask team lead for fresh keys
- Clear browser cache (Ctrl+Shift+Delete)

### ❌ "File upload doesn't work"
- Verify file is PDF format
- Check file size is < 10MB
- Try different file
- Check browser console for errors

---

## File Structure (What Goes Where?)

```
my_classroom/
├── src/
│   ├── app/
│   │   ├── page.tsx              → Landing page
│   │   ├── auth/
│   │   │   ├── login/page.tsx    → Login form
│   │   │   └── signup/page.tsx   → Signup form
│   │   ├── student/classes/      → Student dashboard
│   │   ├── teacher/classes/      → Teacher dashboard
│   │   └── class/[classId]/
│   │       ├── study-room/       → Study room
│   │       └── live/             → Live class
│   ├── components/               → Reusable UI components
│   ├── utils/supabase/           → Database client
│   └── api/                      → Backend endpoints
├── supabase/schema.sql           → Database schema
├── scripts/seed.js               → Test data generator
└── public/                       → Images, fonts, etc.
```

---

## Making Changes

### Before Starting Work
```bash
# Get latest code
git pull origin main

# Create a new branch
git checkout -b feature/your-feature-name
```

### After Making Changes
```bash
# See what changed
git status

# Stage changes
git add .

# Commit with message
git commit -m "Add: describe what you did"

# Push to GitHub
git push origin feature/your-feature-name

# Create Pull Request on GitHub
# Assign team lead for review
```

### After Review & Approval
```bash
# Team lead merges to main
# Vercel auto-deploys to production ✅
# Visit production URL to verify
```

---

## Communication

### Report Issues
1. Create GitHub Issue with:
   - What you tried
   - What happened (error message)
   - What you expected
   - Screenshots if helpful

### Ask Questions
- Slack/Discord: @team-lead
- Email: team-email@company.com
- GitHub Discussion: Discussions tab

### Share Feedback
- Post on #feedback channel
- Comment on Issues
- Submit pull requests

---

## Tips & Tricks

### Faster Development
```bash
# Terminal 1: Watch for TypeScript errors
npm run build -- --watch

# Terminal 2: Run dev server
npm run dev
```

### Test Different Roles
```bash
# Terminal 1
npm run dev

# Browser 1: Login as student (Private)
# Browser 2: Login as teacher (Private)
# Test interaction between roles
```

### Clear Cache
```bash
# Delete node_modules and reinstall
rm -r node_modules
npm install

# On Windows CMD:
rmdir /s /q node_modules
npm install
```

---

## Learning Resources

### Quick Start
- Read: `README.md` (project overview)
- Try: Sign up and explore UI
- Ask: Team lead for walkthrough

### Deep Dive
- Architecture: `docs/ARCHITECTURE.md`
- Database: `supabase/schema.sql`
- API: `docs/API.md`

### Best Practices
- Keep `main` branch stable
- Always test before pushing
- Write clear commit messages
- Review teammates' pull requests

---

## FAQ

### Q: Do I need to deploy locally?
**A:** No, visit production URL to try. Clone only if developing.

### Q: Can I use MySQL instead of Supabase?
**A:** No, Supabase is required. But you can use any Supabase project.

### Q: How do I reset my password?
**A:** Click "Sign In" → "Forgot password?" (coming soon)

### Q: Can I delete my account?
**A:** Contact team lead. Self-deletion coming in v2.

### Q: What if I break something?
**A:** No worries! Make a new branch and ask for help. We can revert anytime.

---

## Security Reminder

⚠️ **IMPORTANT:**
- Never share `.env.local` file
- Never commit credentials to GitHub
- Never post API keys in chat
- Use strong, unique passwords
- Report security issues privately

---

## Next Steps

1. ✅ Read this file
2. ✅ Ask for .env.local values
3. ✅ Clone repo: `git clone ...`
4. ✅ Run `npm install`
5. ✅ Run `npm run dev`
6. ✅ Visit http://localhost:3000
7. ✅ Create account and explore
8. ✅ Say "ready!" on Slack 🚀

---

## Questions?

- **Setup issues?** → Ask team lead
- **Feature unclear?** → Check DOCUMENTATION.md
- **Found a bug?** → Create GitHub Issue
- **Want to help?** → Create Pull Request

---

**Welcome to the team! 🎓**

Let's build amazing things together.

---

**Version:** 1.0
**Last Updated:** 2024-11-30
**Questions?** DM team lead
