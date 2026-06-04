# 📋 Quick Reference Card

## For Fast Access

### URLs
```
Landing:     http://localhost:3000
Login:       http://localhost:3000/auth/login
Signup:      http://localhost:3000/auth/signup
Dashboard:   http://localhost:3000/student/classes
Study Room:  http://localhost:3000/class/[classId]/study-room
Live Class:  http://localhost:3000/class/[classId]/live
```

### Commands
```bash
npm run dev              # Start dev server (port 3000)
npm run build            # Build for production
npm run seed             # Create test data
npm run lint             # Check code quality
```

### Key Files
```
.env.local              # ⚠️ Never commit! Keep secret
src/app/page.tsx        # Landing page
supabase/schema.sql     # Database tables & triggers
scripts/seed.js         # Test data creator
package.json            # Dependencies & scripts
```

### Test Accounts
```
Teacher: teacher@calmlearn.com / password123
Student: student@calmlearn.com / password123
```

### Credentials (Ask Team Lead)
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

---

## Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| Port 3000 in use | `npm run dev -- -p 3001` |
| node_modules broken | `rm -r node_modules && npm install` |
| Env vars missing | Ask team lead for `.env.local` |
| Signup not working | Check Supabase connection |
| File upload fails | Verify storage bucket exists |
| "Build failed" | `npm run build` locally first |

---

## Development Workflow

```bash
# 1. Start server
npm run dev

# 2. Open http://localhost:3000

# 3. Make code changes

# 4. Browser auto-refreshes 🎉

# 5. Check console for errors (F12)

# 6. Repeat 3-5 until happy

# 7. Commit & push
git add .
git commit -m "Fix: ..."
git push origin main
```

---

## File Size Limits

| Item | Limit | Note |
|------|-------|------|
| PDF Upload | 10 MB | Per file |
| Database | 500 MB | Supabase free tier |
| Storage | 1 GB | Supabase free tier |

---

## Support Channels

| Topic | Where |
|-------|-------|
| Setup help | Ask team lead |
| Bug reports | GitHub Issues |
| Feature request | GitHub Discussions |
| Urgent issue | Slack/Email |

---

## Performance Tips

- [ ] Use `npm run dev` for development (faster)
- [ ] Test with `npm run build` before deploying
- [ ] Clear browser cache: Ctrl+Shift+Delete
- [ ] Monitor bundle size: `npm run build --analyze`
- [ ] Disable browser extensions if slow

---

## Git Essentials

```bash
# Daily workflow
git pull origin main                    # Get latest
git checkout -b feature/my-feature      # New branch
git add .                               # Stage changes
git commit -m "Add: my feature"         # Commit
git push origin feature/my-feature      # Push
# → Create Pull Request on GitHub

# Emergency: Undo changes
git restore .                           # Discard all
git reset HEAD~1                        # Undo last commit
git revert HEAD                         # Revert & create new commit
```

---

## TypeScript Tips

```typescript
// Use types for safety
const user: User = { id: "123", name: "Sam" };

// Import types
import type { Profile } from "@/types";

// Check for errors
npm run build
```

---

## React Tips

```typescript
// Functional component
export default function MyComponent() {
  const [state, setState] = useState("");
  
  return <div>{state}</div>;
}

// Client-side only
"use client";

// Server-side only
export const dynamic = "force-dynamic";
```

---

## Supabase Quick Tips

```typescript
// Get user
const { data: { user } } = await supabase.auth.getUser();

// Query data
const { data, error } = await supabase
  .from("table_name")
  .select("*");

// Insert data
await supabase
  .from("table_name")
  .insert({ column: "value" });

// Update data
await supabase
  .from("table_name")
  .update({ column: "new_value" })
  .eq("id", id);
```

---

## Browser DevTools (F12)

| Tab | Use For |
|-----|---------|
| Console | See errors & logs |
| Network | Check API requests |
| Application | View cookies & storage |
| Elements | Inspect HTML |
| Sources | Debug JavaScript |

---

## Keyboard Shortcuts

```
F12          - Open DevTools
Ctrl+Shift+R - Hard refresh (clear cache)
Ctrl+/       - Comment out code
Ctrl+Shift+L - Format code (VS Code)
Ctrl+Space   - Auto-complete (VS Code)
```

---

## Environment Setup Checklist

- [ ] Node.js 18+ installed
- [ ] Git installed and configured
- [ ] Text editor (VS Code recommended)
- [ ] `.env.local` file with credentials
- [ ] `node_modules` installed (`npm install`)
- [ ] Dev server runs (`npm run dev`)
- [ ] Can access http://localhost:3000

---

## Testing Checklist

Before pushing code:
- [ ] No console errors (F12)
- [ ] All features work locally
- [ ] Responsive on mobile (DevTools toggle)
- [ ] Forms validate correctly
- [ ] Database queries work
- [ ] No hardcoded credentials
- [ ] Git status clean

---

## Deployment Checklist

Before merging to main:
- [ ] Code reviewed
- [ ] Tests passing
- [ ] No breaking changes
- [ ] Environment vars set
- [ ] Vercel build passes
- [ ] Production URL works

---

## Team Member Roles

| Role | Permissions |
|------|-------------|
| Admin | All access, production deploy |
| Developer | Code, test, cannot deploy |
| Tester | Test accounts, report issues |
| Designer | View code, suggest changes |

---

## Schedule

| Day | Meeting | Purpose |
|-----|---------|---------|
| Mon | Standup | What's planned? |
| Wed | Code review | Merge PRs |
| Fri | Demo | Show progress |

---

## Resources

- **Documentation:** See /docs folder
- **API Reference:** See /docs/API.md
- **Architecture:** See /docs/ARCHITECTURE.md
- **Troubleshooting:** See /docs/TROUBLESHOOTING.md

---

## Emergency Contacts

- **Team Lead:** [Name] - [Email]
- **Backup:** [Name] - [Email]
- **On-Call:** [Rotation schedule]

---

## Useful Links

- GitHub: https://github.com/YOUR_USERNAME/my_classroom
- Vercel: https://vercel.com/dashboard
- Supabase: https://app.supabase.com
- Production: https://my_classroom-xxx.vercel.app

---

## Quick Wins (Easy Tasks to Start With)

- [ ] Fix typo in landing page
- [ ] Add new demo account
- [ ] Write documentation
- [ ] Create GitHub issue for bug
- [ ] Review teammate's PR

---

## Quick Start (TL;DR)

```bash
# Clone
git clone https://github.com/YOUR_USERNAME/my_classroom.git && cd my_classroom

# Install
npm install

# Setup
# Create .env.local with credentials from team lead

# Run
npm run dev

# Visit
# http://localhost:3000

# Done! 🎉
```

---

**Print this out and tape it to your monitor! 📌**

**Last Updated:** 2024-11-30
**Version:** 1.0
