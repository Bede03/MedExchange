# MedExchange - Getting Started Checklist

Use this checklist to ensure your MedExchange system is properly set up and ready to use.

---

## ✅ Pre-Setup Requirements

- [ ] **Node.js Installed**: `node --version` returns v16+
- [ ] **npm Installed**: `npm --version` returns v8+
- [ ] **Git Installed**: `git --version` (optional but recommended)
- [ ] **Supabase Account Created**: Free tier at supabase.com
- [ ] **Text Editor**: VS Code or similar installed
- [ ] **Internet Connection**: Stable for downloads

---

## ✅ Supabase Project Setup

### Create Project
- [ ] Logged into supabase.com
- [ ] Created new project (name: "MedExchange")
- [ ] Set strong database password
- [ ] Selected region closest to location
- [ ] Project initialized and ready (check email)

### Get Credentials
- [ ] Found Project URL (Settings → API)
- [ ] Copied Anon Key (Settings → API)
- [ ] Credentials stored safely (not in Git)
- [ ] Format verified: `https://xxxxx.supabase.co`

### Setup Database
- [ ] Went to SQL Editor in Supabase
- [ ] Copied `backend/sql/schema.sql` content
- [ ] Executed in SQL Editor
- [ ] All tables created (check): hospitals, profiles, patients, etc.
- [ ] RLS policies applied
- [ ] Indexes created

### Add Test Data (Optional)
- [ ] Copied `backend/sql/test_data.sql`
- [ ] Executed in SQL Editor
- [ ] Data visible in tables:
  - [ ] 3 hospitals added
  - [ ] Test users in profiles
  - [ ] Sample patients added
  - [ ] Medical records created

### Create Auth Users (Required)
- [ ] Went to Authentication → Users
- [ ] Created admin@central.hospital / TestPassword123!
- [ ] Created sarah@central.hospital / TestPassword123!
- [ ] Created staff@central.hospital / TestPassword123!
- [ ] All 3 users visible in Supabase Auth

---

## ✅ Frontend Setup

### Install & Configure
- [ ] Navigated to `frontend` directory
- [ ] Ran `npm install` (took 2-5 minutes)
- [ ] `node_modules` folder created
- [ ] `package-lock.json` generated

### Environment Variables
- [ ] Created `.env.local` file in `frontend/`
- [ ] Added `VITE_SUPABASE_URL=https://xxxxx.supabase.co`
- [ ] Added `VITE_SUPABASE_ANON_KEY=your-key-here`
- [ ] Verified file name starts with dot (`.env.local`)
- [ ] File is in `frontend/` directory (not root)
- [ ] File NOT in Git (check .gitignore)

### Start Development Server
- [ ] Ran `npm run dev` from `frontend/` directory
- [ ] Output showed: `Local: http://localhost:3000`
- [ ] Browser opened automatically (or manual: http://localhost:3000)
- [ ] No errors in terminal

---

## ✅ Application Testing

### Login Page
- [ ] Page loaded at http://localhost:3000
- [ ] Login form visible
- [ ] Can enter email and password
- [ ] "Sign up here" link works

### Test Login
- [ ] Logged in with: `admin@central.hospital` / `TestPassword123!`
- [ ] No error messages
- [ ] Redirected to `/dashboard`
- [ ] Dashboard loaded successfully

### Dashboard Page
- [ ] Four stat cards visible (Users, Hospitals, Patients, Referrals)
- [ ] Numbers displayed correctly
- [ ] Recent Referrals section shows data
- [ ] Quick Actions buttons visible (Send Referral, etc.)
- [ ] User info shown in sidebar (name, role)
- [ ] Logout button visible

### Sidebar Navigation
- [ ] Sidebar visible with hospital name
- [ ] Navigation links: Dashboard, Patients, Referrals, Admin (if admin)
- [ ] Hover effects work
- [ ] Mobile menu toggle works (on small screens)

### Patients Page
- [ ] Navigated to Patients
- [ ] Patient list visible
- [ ] "Add Patient" button present
- [ ] Patient table shows columns: Name, DOB, Gender, Phone, Created, Actions
- [ ] Can click "View" on a patient

### Patient Details Page
- [ ] Clicked View on a patient
- [ ] Detailed patient info loaded
- [ ] Tabs visible: Demographics, Medical, Labs, Documents, Shared
- [ ] Demographics tab shows all patient info
- [ ] Can see medical records, lab results, documents

### Referrals Page
- [ ] Navigated to Referrals
- [ ] Two sections: "Sent Requests" and "Received Requests"
- [ ] "New Referral" button present
- [ ] Tables show referral details

### Create New Referral
- [ ] Clicked "New Referral" button
- [ ] Form modal appeared
- [ ] Can enter: Patient Name, Hospital, Reason
- [ ] Can select data types (Demographics, Medical History, etc.)
- [ ] Can submit form
- [ ] Referral appears in list with PENDING status

### Admin Pages (If Admin)
- [ ] Can access `/admin/users`
- [ ] User list displayed in table
- [ ] Can click "Edit" or "Delete"
- [ ] Can access `/admin/hospitals`
- [ ] Hospital cards displayed
- [ ] Can click "Edit" hospital

### Logout
- [ ] Clicked Logout button
- [ ] Redirected to Login page
- [ ] Session cleared
- [ ] Cannot access dashboard without login

---

## ✅ Browser Console Check

- [ ] Opened DevTools (F12)
- [ ] Console tab selected
- [ ] No red error messages
- [ ] No network request failures (check Network tab)
- [ ] Supabase API calls showing (should see POST requests)

---

## ✅ Database Connectivity

### Check Supabase Connection
- [ ] In Supabase Dashboard → SQL Editor
- [ ] Run: `SELECT COUNT(*) FROM hospitals;`
- [ ] Returns: 3 (if test data added)
- [ ] Run: `SELECT COUNT(*) FROM profiles;`
- [ ] Returns: number of test users created

### Check Auth
- [ ] In Supabase Dashboard → Authentication
- [ ] See created users (3 test accounts)
- [ ] Can see last sign in: "Just now" if recently logged in

---

## ✅ Features Testing

### User Management (Admin Only)
- [ ] Can view users list (if logged in as admin)
- [ ] Can edit user info
- [ ] Can add new user
- [ ] Can delete user (with confirmation)

### Patient Management
- [ ] Can add new patient (form modal)
- [ ] Patient appears in list
- [ ] Can view patient details
- [ ] Can see all tabs (demographics, medical, etc.)

### Referral Workflow
- [ ] Can create referral request
- [ ] Status appears as PENDING
- [ ] Can view referral details
- [ ] Can see all data types requested

### Data Sharing (Two-User Test)
- [ ] Initiate referral from Hospital A
- [ ] Switch user to Hospital B
- [ ] See pending referral
- [ ] Select patient to share
- [ ] Confirm sharing
- [ ] Switch back to Hospital A
- [ ] Can view shared patient data

---

## ✅ Styling & UI

- [ ] Layout is responsive on desktop
- [ ] Layout is responsive on tablet/mobile
- [ ] Sidebar collapses on mobile
- [ ] Colors match TailwindCSS theme (blues)
- [ ] Tables have proper borders
- [ ] Buttons have hover effects
- [ ] Forms have input styling
- [ ] Modals appear centered with overlay

---

## ✅ Performance & Optimization

- [ ] Dashboard loads in < 3 seconds
- [ ] Page navigation is smooth
- [ ] No lag when typing in forms
- [ ] Tables render quickly (< 1 second)
- [ ] Images/icons load as expected

---

## ✅ Error Handling

- [ ] Try entering invalid email → Error shown
- [ ] Try passwords don't match → Error shown
- [ ] Try submitting empty patient form → Error shown
- [ ] Try accessing patient details → Patient data loads
- [ ] Network errors handled gracefully

---

## ✅ Data Persistence

- [ ] Close browser tab
- [ ] Reopen http://localhost:3000
- [ ] Users still logged out (no auto-login)
- [ ] Can log back in
- [ ] Previously created patients still exist
- [ ] Referrals still visible

---

## ✅ Documentation Review

- [ ] Read `docs/README.md` - system overview makes sense
- [ ] Read `docs/QUICKSTART.md` - setup steps were clear
- [ ] Read `docs/API.md` - understand API patterns
- [ ] Read `docs/ARCHITECTURE.md` - understand database design
- [ ] Understand `docs/DEPLOYMENT.md` - for later deployment

---

## ✅ Troubleshooting Verified

### If issues occurred, tried:
- [ ] Cleared browser cache (Ctrl+Shift+Delete / Cmd+Shift+Delete)
- [ ] Restarted development server (`npm run dev`)
- [ ] Checked .env.local has credentials
- [ ] Verified Supabase URL format
- [ ] Checked browser console for errors (F12)
- [ ] Verified database tables exist in Supabase
- [ ] Verified auth users created in Supabase

---

## ✅ Ready for Development

- [ ] Development server runs without errors (`npm run dev`)
- [ ] All pages accessible and functional
- [ ] Database connected and returning data
- [ ] Authentication working
- [ ] UI renders correctly
- [ ] No console errors

---

## ✅ Next Steps

### Immediate
- [ ] Run `npm run dev`
- [ ] Test app for 15 minutes
- [ ] Try all main features
- [ ] Check everything works

### Short Term
- [ ] Review code in `src/pages/` and `src/components/`
- [ ] Understand authentication flow (AuthContext.tsx)
- [ ] Try modifying a component
- [ ] Deploy to test environment (optional)

### Future
- [ ] Customize colors/styling
- [ ] Add new features
- [ ] Connect to production Supabase
- [ ] Deploy to hosting service
- [ ] Add monitoring/analytics

---

## 📝 Common Issues & Solutions

### Issue: "Cannot connect to Supabase"
**Solution**:
- [ ] Verify URL in .env.local
- [ ] Check format: `https://xxxxx.supabase.co`
- [ ] Restart dev server
- [ ] Check network connection

### Issue: ".env.local not found"
**Solution**:
- [ ] File must be named `.env.local` (with dot)
- [ ] Must be in `frontend/` directory
- [ ] Must restart dev server after creating
- [ ] Check it's NOT in .gitignore (it is, that's correct)

### Issue: "Module not found"
**Solution**:
- [ ] Run `npm install` again
- [ ] Delete `node_modules` and `package-lock.json`
- [ ] Run `npm install` fresh
- [ ] Restart dev server

### Issue: Port 3000 already in use
**Solution**:
- [ ] Kill the process using port 3000
- [ ] Or use different port: `npm run dev -- --port 3001`
- [ ] Or restart your computer

### Issue: Database queries return empty
**Solution**:
- [ ] Verify test_data.sql was executed
- [ ] Check hospital_id values match
- [ ] Verify RLS policies aren't blocking access
- [ ] Check user belongs to correct hospital

---

## 🎯 Success Criteria

You are **DONE** when:

✅ Development server runs without errors  
✅ Can login with test account  
✅ Dashboard displays correctly  
✅ Can view/create patients  
✅ Can create/view referrals  
✅ Database has test data  
✅ No console errors  
✅ UI is responsive  
✅ All navigation works  

---

## 🚀 You're Ready!

If all checkboxes are checked ✅, your MedExchange system is fully set up and functional.

**Next**: 
1. Review the codebase
2. Try modifying components
3. Test the referral workflow with multiple users
4. Read the improvement suggestions in docs/README.md

---

## 📞 Need Help?

Refer to documentation:
- Setup: `docs/ENVIRONMENT_SETUP.md`
- Quick Start: `docs/QUICKSTART.md`
- API Reference: `docs/API.md`
- Architecture: `docs/ARCHITECTURE.md`
- Deployment: `docs/DEPLOYMENT.md`

**Questions?** Check `docs/README.md` for resources.

---

**Last Updated**: March 2026  
**Setup Time**: ~20 minutes  
**Status**: Ready for Development ✅
