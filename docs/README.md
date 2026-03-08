# MedExchange - Hospital Referral Data Exchange System

A comprehensive full-stack healthcare system for secure hospital-to-hospital patient information exchange through a referral request workflow.

## 📋 Project Structure

```
MedExchange/
├── frontend/                 # React + TypeScript + Vite application
│   ├── src/
│   │   ├── pages/           # Page components
│   │   ├── components/      # Reusable components
│   │   ├── context/         # React context (Auth)
│   │   ├── hooks/           # Custom React hooks
│   │   ├── lib/             # Utilities (Supabase client)
│   │   ├── types/           # TypeScript types
│   │   ├── App.tsx          # Main app component
│   │   ├── main.tsx         # Entry point
│   │   └── index.css        # Global styles
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── index.html
├── backend/
│   ├── functions/           # Supabase Edge Functions
│   │   ├── delete-user/     # User deletion function
│   │   └── approve-referral/ # Referral approval function
│   └── sql/
│       ├── schema.sql       # Database schema with RLS policies
│       ├── test_data.sql    # Example test data
│       └── migrations/      # Future migrations
└── docs/                    # Documentation

```

## 🚀 Features

### 1. Authentication System
- **Signup**: Users register with Full Name, Email, Hospital, Role, Password
- **Login**: Secure authentication via Supabase Auth
- **Role-Based Access Control**: Admin, Clinician, Hospital Staff roles
- **Hospital Association**: Each user belongs to exactly one hospital

### 2. Admin Panel
- **User Management**: View, create, edit, delete users
- **Hospital Management**: Manage hospital information
- **Dashboard Stats**: Total Users, Hospitals, Patients, Referrals
- **Audit Logging**: Track all data sharing actions

### 3. Patient Management
- **Patient Records**: Add and manage patients per hospital
- **Patient Details**: View comprehensive patient information
- **Medical Records**: Diagnosis and treatment history
- **Lab Results**: Test results and values
- **Documents**: Uploaded medical documents
- **Row-Level Security**: Only own hospital's patients visible

### 4. Referral Request System (Core Feature)

#### Sending a Referral:
1. Clinician creates referral request from dashboard
2. Specifies: Patient Name, Receiving Hospital, Reason, Data Types
3. Request stored with status: `PENDING`
4. Receiving hospital notified

#### Receiving & Approving:
1. Receiving hospital sees referral in dashboard
2. Hospital staff reviews referral details
3. Selects patient record to share
4. System shows confirmation modal with all data
5. Staff confirms and approves sharing
6. Patient data securely transmitted
7. Referral status updated to: `COMPLETED`

#### Data Shared:
- Demographics (name, DOB, gender, contact)
- Medical history & diagnoses
- Lab results
- Uploaded documents

### 5. Dashboard
- **Quick Stats**: Users, Hospitals, Patients, Referrals
- **Recent Referrals**: Quick access to latest requests
- **Quick Actions**: Send referral, view patients, manage users
- **Hospital-Specific View**: Only relevant data displayed

## 🛠️ Technology Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Lucide React** - Icons
- **React Router** - Navigation
- **Supabase JS Client** - Backend communication

### Backend
- **Supabase** - PostgreSQL Database
- **Supabase Auth** - Authentication
- **Supabase Edge Functions** - Serverless functions
- **PostgreSQL** - Database engine
- **Row Level Security (RLS)** - Data security

## 📦 Installation & Setup

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Supabase account

### 1. Clone and Setup Frontend

```bash
cd frontend
npm install
```

### 2. Configure Supabase

Create a `.env.local` file in the `frontend` directory:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Setup Database

1. Create a new Supabase project
2. In SQL Editor, run `backend/sql/schema.sql` to create tables and policies
3. Run `backend/sql/test_data.sql` to populate test data
4. Create auth users in Supabase Auth dashboard

### 4. Deploy Edge Functions

```bash
supabase functions deploy delete-user
supabase functions deploy approve-referral
```

### 5. Run Frontend

```bash
npm run dev
```

Access the app at `http://localhost:3000`

## 👥 Test Accounts

Use the UUIDs from test_data.sql to create matching Supabase Auth users:

**Admin Account**
- Email: admin@central.hospital
- Password: TestPassword123!
- Role: Admin
- Hospital: Central Medical Hospital

**Clinician Account**
- Email: sarah@central.hospital
- Password: TestPassword123!
- Role: Clinician
- Hospital: Central Medical Hospital

**Hospital Staff**
- Email: staff@central.hospital
- Password: TestPassword123!
- Role: Hospital Staff
- Hospital: Central Medical Hospital

## 🔒 Security Features

### Row-Level Security (RLS)
- Users can only view/edit their hospital's patients
- Referrals visible only to involved hospitals
- Medical records only accessible to patient's hospital
- Shared data only visible to referral participants

### Authentication
- Supabase Auth handles secure password hashing
- JWT tokens for API authentication
- Session management built-in

### Data Sharing Audit
- All shares logged in audit_logs table
- Timestamp recorded for each action
- Hospital and user tracked

## 📊 Database Schema

### Core Tables
- **hospitals**: Hospital information
- **profiles**: User profiles (linked to auth.users)
- **patients**: Patient records (hospital-owned)
- **medical_records**: Patient diagnoses and treatments
- **lab_results**: Lab test results
- **documents**: Uploaded medical files

### Referral Tables
- **referrals**: Referral requests between hospitals
- **shared_patient_data**: Records of shared patient information
- **audit_logs**: Audit trail of all actions

## 🔄 Referral Workflow

```
┌─────────────┐
│ Hospital A  │ (Requesting)
└──────┬──────┘
       │ Creates Referral Request
       │ Status: PENDING
       │
       ↓
┌─────────────────────────────────┐
│ Referral in Hospital B Dashboard │
│ Status: PENDING                  │
└────────────┬────────────────────┘
             │ Review patient record
             │ Select patient
             │ Confirm data to share
             │
             ↓
┌──────────────────────────────┐
│ Data Shared Successfully      │
│ Status: COMPLETED            │
│ Data visible in Hospital A    │
└──────────────────────────────┘
```

## 📱 Pages Overview

### Public Pages
- `/login` - User login
- `/signup` - User registration

### Protected Pages
- `/dashboard` - Main dashboard with stats
- `/patients` - Patient list and management
- `/patients/:id` - Detailed patient information
- `/referrals` - Sent and received referrals
- `/referrals/:id` - Referral details and actions
- `/admin/users` - User management (Admin only)
- `/admin/hospitals` - Hospital management (Admin only)

## 🚀 Next Steps & Enhancements

- [ ] Email notifications for referral requests
- [ ] Document upload with file type validation
- [ ] Advanced search and filtering
- [ ] Referral templates
- [ ] Patient consent management
- [ ] Compliance reports (HIPAA, GDPR)
- [ ] Mobile app (React Native)
- [ ] Analytics dashboard
- [ ] Multi-language support
- [ ] API documentation

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Commit changes: `git commit -am 'Add new feature'`
3. Push to branch: `git push origin feature/my-feature`
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For issues and questions, please contact the development team or create an issue in the repository.

---

**Version**: 1.0.0  
**Last Updated**: March 2026
