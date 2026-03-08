# MedExchange Project - Quick Start Guide

## 🎯 Setup Instructions

### Step 1: Set Up Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and create a new project
2. Note your **Project URL** and **Anon Key**
3. Open the SQL Editor in Supabase dashboard

### Step 2: Create Database Schema

1. Copy contents from `backend/sql/schema.sql`
2. Paste into Supabase SQL Editor
3. Execute the SQL
4. This creates all tables with RLS policies

### Step 3: Add Test Data

1. Copy contents from `backend/sql/test_data.sql`
2. Paste into Supabase SQL Editor
3. Execute to populate test hospitals and patients

### Step 4: Create Auth Users

In Supabase Dashboard → Authentication → Users:

1. **Create Admin User**
   - Email: admin@central.hospital
   - Password: TestPassword123!

2. **Create Clinician User**
   - Email: sarah@central.hospital
   - Password: TestPassword123!

3. **Create Staff User**
   - Email: staff@central.hospital
   - Password: TestPassword123!

Note: Copy the user IDs (UUID) from auth.users and verify they match test_data.sql

### Step 5: Deploy Edge Functions

```bash
# Install Supabase CLI
npm install -g supabase

# Navigate to project
cd MedExchange

# Deploy functions
supabase functions deploy delete-user
supabase functions deploy approve-referral
```

### Step 6: Configure Frontend

1. Copy `frontend/.env.example` to `frontend/.env.local`
2. Add your Supabase credentials:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

### Step 7: Install & Run

```bash
cd frontend
npm install
npm run dev
```

App will open at `http://localhost:3000`

## 🧪 Testing the Referral System

### Test Flow:

1. **Login as Clinician (Hospital A)**
   - Email: sarah@central.hospital
   - Password: TestPassword123!

2. **Send Referral Request**
   - Go to Referrals → New Referral
   - Patient: John Smith
   - To Hospital: Riverside Health Center
   - Reason: Cardiology consultation
   - Data Types: demographics, medical_history, lab_results
   - Click: Send Request

3. **Switch to Hospital B (Receiving)**
   - Create new session/logout
   - Login as: mike@riverside.hospital
   - Go to Referrals

4. **Receive & Approve Referral**
   - Click "Review" on the referral
   - Select patient: Robert Johnson
   - Click "Send Patient Information"
   - Confirm in modal
   - Status changes to COMPLETED

5. **View Shared Data**
   - Hospital A can now see patient data
   - Check Patient Details for shared information

## 🔑 Key Features to Test

- ✅ User login and role-based dashboard
- ✅ Patient creation and management
- ✅ Referral creation and tracking
- ✅ Data sharing workflow
- ✅ Admin user management
- ✅ Hospital management
- ✅ Audit logs

## 📝 Important Notes

- RLS policies restrict data access by hospital
- Edge Functions handle sensitive operations (user deletion, data sharing)
- Shared data requires both hospitals' confirmation
- All actions are logged for audit purposes
- Patient data is isolated per hospital

## 🐛 Troubleshooting

### "User doesn't have access to hospital"
- Verify profile.hospital_id matches patient.hospital_id
- Check RLS policies in SQL Editor

### "Referral not found"
- Ensure both hospitals exist
- Check referral status in database

### Edge Function Returns 404
- Verify functions are deployed: `supabase functions list`
- Check function URLs in Network tab of browser DevTools

### Auth Issues
- Clear browser cookies
- Verify .env.local has correct Supabase URL and key
- Check user exists in Supabase Auth dashboard

## 📚 Useful Resources

- [Supabase Docs](https://supabase.com/docs)
- [React Documentation](https://react.dev)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

---

**For detailed system documentation, see `docs/README.md`**
