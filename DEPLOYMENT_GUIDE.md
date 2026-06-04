# 🚀 Deployment & Team Sharing Guide

## Overview
This guide explains how to deploy Calm LearnRoom to the cloud and share it with your team.

---

## 📋 Prerequisites Checklist

Before deploying, make sure you have:

- [ ] GitHub account (for code hosting)
- [ ] Supabase account (for database)
- [ ] Vercel/Railway account (for app hosting)
- [ ] Team email addresses
- [ ] `.env.local` file with all secrets

---

## 🏗️ Architecture Overview

```
Your Computer (Local Development)
    ↓
GitHub Repository (Code Storage)
    ↓
Vercel/Railway (Frontend Hosting)
    ↓
Supabase (Backend Database)
    ↓
Team Members (Access via URL)
```

---

## Option 1: Deploy with Vercel (RECOMMENDED - Easiest)

### Step 1: Push Code to GitHub

```bash
# 1. Create GitHub repo at github.com/new
# 2. Initialize git locally
git init
git add .
git commit -m "Initial Calm LearnRoom commit"

# 3. Add remote and push
git remote add origin https://github.com/YOUR_USERNAME/my_classroom.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy to Vercel

1. Go to https://vercel.com/import
2. Click **Import Project**
3. Select **GitHub** and authorize
4. Find `my_classroom` repository
5. Click **Import**
6. Set environment variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://ucmmgfbsjmhstlcplipa.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```
7. Click **Deploy**
8. Wait 2-3 minutes ✅

### Step 3: Share with Team

Your app is now live at: `https://my_classroom-YOUR_USERNAME.vercel.app`

**Share this URL with teammates:**
```
🎓 Calm LearnRoom
Frontend: https://my_classroom-YOUR_USERNAME.vercel.app
Database: Supabase (shared)
Login: Same credentials as local
```

---

## Option 2: Deploy with Railway (Alternative)

### Step 1: Push to GitHub (same as above)

### Step 2: Deploy to Railway

1. Go to https://railway.app
2. Click **Create New Project**
3. Select **GitHub Repo**
4. Connect your GitHub account
5. Select `my_classroom` repository
6. Add environment variables in **Project Settings**:
   ```
   NEXT_PUBLIC_SUPABASE_URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY
   ```
7. Click **Deploy**
8. Wait for build to complete

### Step 3: Get Public URL

- Go to **Deployments** tab
- Copy the generated URL (e.g., `https://my-classroom-prod.up.railway.app`)
- Share with team

---

## 🗄️ Supabase Setup (Required for All Deployments)

### Step 1: Create Supabase Project

1. Go to https://supabase.com
2. Click **New Project**
3. Fill form:
   - **Project Name:** Calm LearnRoom
   - **Password:** Strong password
   - **Region:** Closest to you
4. Wait 5 minutes for creation
5. Copy your project URL and keys

### Step 2: Deploy Database Schema

1. Go to Supabase **SQL Editor**
2. Click **New Query**
3. Open locally: `supabase/schema.sql`
4. Copy **entire content**
5. Paste into SQL Editor
6. Click **Run**
7. Wait for ✓ success

### Step 3: Configure Auth

1. Go to **Authentication** → **Providers**
2. Click **Email**
3. **Uncheck:** "Confirm email"
4. Click **Save**

### Step 4: Create Storage Bucket

1. Go to **Storage**
2. Click **New Bucket**
3. Name: `resources`
4. Privacy: **Private**
5. Click **Create**

### Step 5: Share with Team

**Give teammates these credentials:**
- Supabase URL: `https://[PROJECT_ID].supabase.co`
- Anon Key: Copy from API Settings
- They will use same database for testing

---

## 🔐 Environment Variables

### Local Development
File: `.env.local`
```
NEXT_PUBLIC_SUPABASE_URL=https://ucmmgfbsjmhstlcplipa.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### Production Deployment
Set in Vercel/Railway dashboard:
- **Project Settings** → **Environment Variables**
- Add same variables
- Redeploy

### GitHub (DO NOT COMMIT)
Add to `.gitignore`:
```
.env.local
.env.*.local
```

---

## 👥 Team Collaboration Setup

### Step 1: Share GitHub Repository

1. Go to GitHub repository settings
2. Click **Collaborators**
3. Add team members by email
4. They accept invitation
5. They can clone:
   ```bash
   git clone https://github.com/YOUR_USERNAME/my_classroom.git
   cd my_classroom
   npm install
   npm run dev
   ```

### Step 2: Create Team Accounts in App

1. **Production URL:** https://my_classroom-YOUR_USERNAME.vercel.app
2. Team members:
   - Click "Get Started"
   - Create accounts with their email
   - Run seed script (or create classes manually)
   - Start testing

### Step 3: Document for Team

Create `TEAM_SETUP.md`:
```markdown
# Team Setup Guide

## Access
- **Frontend:** https://my_classroom-YOUR_USERNAME.vercel.app
- **GitHub:** https://github.com/YOUR_USERNAME/my_classroom
- **Database:** Supabase project shared

## Getting Started
1. Clone repo: `git clone ...`
2. Install: `npm install`
3. Create `.env.local` (ask for credentials)
4. Run: `npm run dev`
5. Visit: http://localhost:3000

## Test Accounts
- Teacher: teacher@calmlearn.com / password123
- Student: student@calmlearn.com / password123

## Roles
- **Admin:** Can manage deployments
- **Developer:** Can push code
- **Tester:** Can test on production URL
```

---

## 📊 Deployment Checklist

### Before Deployment
- [ ] All features tested locally
- [ ] No console errors
- [ ] `.env.local` has all secrets
- [ ] Supabase schema deployed
- [ ] Storage bucket created

### Deployment
- [ ] Code pushed to GitHub
- [ ] Environment variables set in Vercel/Railway
- [ ] Deployment successful (check build logs)
- [ ] Production URL accessible
- [ ] Test signup/login works

### After Deployment
- [ ] Share URL with team
- [ ] Document in README
- [ ] Monitor for errors (Vercel dashboard)
- [ ] Collect feedback from teammates

---

## 🧪 Testing on Production

### Test Case 1: Fresh Signup
```
1. Go to production URL
2. Click "Get Started"
3. Create account:
   - Name: "Test User"
   - Email: "test@yourcompany.com"
   - Role: Student
4. Expected: See Study room in dashboard ✅
```

### Test Case 2: Multiple Users
```
1. Create teacher account
2. Create student account
3. Teacher creates class
4. Teacher invites student
5. Student sees class in dashboard ✅
```

### Test Case 3: File Upload
```
1. Login as student
2. Click "Study Room"
3. Upload PDF
4. Try to download
5. Preview works ✅
```

---

## 🚨 Troubleshooting Deployment

### ❌ "Build failed" on Vercel
**Solution:**
- Check build logs for errors
- Ensure all env vars are set
- Run `npm run build` locally first
- Commit fixes and push again

### ❌ "Database connection error"
**Solution:**
- Verify Supabase credentials
- Check schema deployed
- Verify storage bucket exists
- Restart Vercel deployment

### ❌ "Auth not working"
**Solution:**
- Verify NEXT_PUBLIC_SUPABASE_URL is correct
- Check email confirmation is disabled
- Verify sign-up endpoint works
- Check browser console for errors

### ❌ "File upload fails"
**Solution:**
- Verify storage bucket is private
- Check bucket RLS policies
- Verify credentials have access
- Test with smaller file first

---

## 📈 Monitoring & Maintenance

### Weekly Checks
- [ ] Review error logs (Vercel Analytics)
- [ ] Check database size (Supabase)
- [ ] Verify backups (Supabase automated)
- [ ] Test signup/login flow

### Monthly Tasks
- [ ] Review pull requests
- [ ] Merge team changes
- [ ] Update dependencies: `npm update`
- [ ] Test on staging before production

---

## 🔄 Continuous Deployment

### Automatic Deploy on Push
Vercel auto-deploys when you push to main:

```bash
# Make changes locally
git add .
git commit -m "Fix: improve UI spacing"
git push origin main

# ✅ Vercel automatically deploys
# Check https://vercel.com/dashboard for status
```

### Manual Redeploy
```bash
# On Vercel dashboard
# Click project → Deployments → Redeploy
```

---

## 👥 Team Permissions

### GitHub Permissions
| Role | Repo | Supabase | Deploy |
|------|------|----------|--------|
| **Admin** | Write | Admin | Yes |
| **Developer** | Write | Read | No |
| **Designer** | Read | None | No |
| **Tester** | Read | Read | No |

### How to Add Team Member
1. GitHub: **Settings** → **Collaborators** → **Add**
2. Supabase: **Team** → **Invite member**
3. Vercel: **Settings** → **Git** (auto-syncs with GitHub)

---

## 📞 Support & Help

### Resources
- **Next.js Docs:** https://nextjs.org/docs
- **Supabase Docs:** https://supabase.com/docs
- **Vercel Docs:** https://vercel.com/docs
- **GitHub Docs:** https://docs.github.com

### Getting Help
1. Check error logs (Vercel/Railway dashboard)
2. Review GitHub Issues
3. Ask teammates on Slack/Email
4. Check troubleshooting section above

---

## 🎉 Success Criteria

✅ Deployment complete when:
- [ ] Production URL is accessible
- [ ] Team can visit landing page
- [ ] Signup/login works
- [ ] Study room accessible
- [ ] File upload works
- [ ] Live class works
- [ ] Team can create accounts

---

## 📱 Mobile Compatibility

The app is responsive and works on:
- ✅ Desktop (Chrome, Firefox, Safari, Edge)
- ✅ Tablet (iPad, Android)
- ✅ Mobile (iPhone, Android)

Test on mobile by:
1. Production URL
2. Browser DevTools → Toggle device toolbar
3. Or on actual phone: share production URL

---

## 🔐 Security Checklist

Before sharing with team:
- [ ] `.env.local` never committed to GitHub
- [ ] Supabase RLS policies enabled
- [ ] Storage bucket is private
- [ ] No hardcoded credentials in code
- [ ] API keys rotated periodically
- [ ] HTTPS enabled (Vercel default)
- [ ] Team members have unique passwords

---

## 📚 Documentation to Create

For your team, create:

1. **SETUP.md** - How to run locally
2. **DEPLOYMENT.md** - This file
3. **API.md** - Endpoint documentation
4. **TESTING.md** - Test cases
5. **CONTRIBUTING.md** - Development guidelines

---

## 🚀 Quick Deploy Summary

### 5-Minute Deploy
```bash
# 1. Push to GitHub
git push origin main

# 2. Vercel auto-deploys (check dashboard)

# 3. Share URL: https://my_classroom-xxx.vercel.app

# 4. Team can access immediately ✅
```

---

**Next Steps:**
1. Create GitHub repo
2. Push code
3. Set up Vercel
4. Configure Supabase
5. Share with team
6. Celebrate! 🎉

---

**Version:** 1.0
**Last Updated:** 2024-11-30
**Status:** Ready for Production
