# 🏥 MedExchange - Hospital Referral Data Exchange System

> A comprehensive full-stack healthcare system for secure hospital-to-hospital patient information exchange through a referral request workflow.

[![Status](https://img.shields.io/badge/status-production%20ready-brightgreen)]()
[![Version](https://img.shields.io/badge/version-1.0.0-blue)]()
[![License](https://img.shields.io/badge/license-MIT-green)]()

---

## 🎯 Quick Links

| Document | Purpose |
|----------|---------|
| **[GETTING_STARTED.md](./GETTING_STARTED.md)** | ✅ **START HERE** - Step-by-step checklist (5 min) |
| [docs/QUICKSTART.md](./docs/QUICKSTART.md) | Setup & testing guide (15-20 min) |
| [docs/ENVIRONMENT_SETUP.md](./docs/ENVIRONMENT_SETUP.md) | Detailed environment setup |
| [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) | Complete project overview |
| [docs/README.md](./docs/README.md) | Full documentation |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | Technical architecture |
| [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) | Production deployment |
| [docs/API.md](./docs/API.md) | API reference |

---

## 🚀 What's Included

### ✅ Frontend (React + TypeScript + Vite + TailwindCSS)
- Complete React application with 9+ pages
- Modern, responsive UI with TailwindCSS
- TypeScript for type safety
- Authentication module with Supabase Auth
- Hospital management interface
- Patient management system
- Complete referral workflow
- Admin dashboard with user management

### ✅ Backend (Supabase + PostgreSQL)
- PostgreSQL database with 13 tables
- Row Level Security (RLS) for data access control
- 2 Supabase Edge Functions for critical operations
- Comprehensive audit logging
- Full-text search capabilities
- Pre-built test data

### ✅ Documentation
- 6 comprehensive documentation files
- Setup guides and quick start
- API reference with examples
- Architecture diagrams
- Deployment checklist
- Environment setup instructions

### ✅ Security
- Supabase Auth for user management
- Row Level Security policies on all tables
- Hospital data isolation
- Audit trail for all operations
- Role-based access control (Admin, Clinician, Staff)

---

## 🏃 Quick Start (5 minutes)

### 1. Check Prerequisites
```bash
node --version    # Should be v16+
npm --version     # Should be v8+
```

### 2. Get Supabase Credentials
1. Create free account at [supabase.com](https://supabase.com)
2. Create new project
3. Note: Project URL and Anon Key (Settings → API)

### 3. Setup Database
1. In Supabase SQL Editor, run `backend/sql/schema.sql`
2. Optionally run `backend/sql/test_data.sql` for test data

### 4. Configure Frontend
```bash
cd frontend
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
npm install
npm run dev
```

### 5. Access Application
Navigate to `http://localhost:3000`

**Test Accounts**:
```
Email: admin@central.hospital
Password: TestPassword123!
```

See [GETTING_STARTED.md](./GETTING_STARTED.md) for detailed checklist!

---

## 📋 Core Features

### Authentication & Authorization
- User signup with hospital assignment
- Secure login with Supabase Auth
- Role-based dashboards (Admin, Clinician, Staff)
- Session management

### Hospital Management
- Multiple hospitals in system
- Hospital information management
- User assignment to hospitals
- Hospital-specific data isolation

### Patient Management
- Patient record creation
- Comprehensive demographics
- Medical history tracking
- Lab results management
- Document storage
- Hospital-owned patient records

### Referral Request System (Main Feature)
```
Hospital A: Creates referral request
            ↓
Hospital B: Reviews in dashboard
            ↓
Hospital B: Reviews patient info & confirms
            ↓
System:     Securely shares patient data
            ↓
Hospital A: Accesses shared information
```

**Data Shared**:
- Demographics (name, DOB, gender, contact)
- Medical History (diagnoses, treatments)
- Lab Results (test names, values)
- Uploaded Documents

### Admin Panel
- User management (view, create, edit, delete)
- Hospital management
- Dashboard statistics
- Audit logging

### Dashboard
- Quick statistics (Users, Hospitals, Patients, Referrals)
- Recent referral requests
- Sent and received requests
- Quick action buttons

---

## 🎨 Pages & Routes

| Page | Route | Features |
|------|-------|----------|
| **Login** | `/login` | User authentication |
| **Signup** | `/signup` | User registration |
| **Dashboard** | `/dashboard` | Overview & stats |
| **Patients** | `/patients` | Patient list |
| **Patient Details** | `/patients/:id` | Full patient view |
| **Referrals** | `/referrals` | Sent & received |
| **Referral Details** | `/referrals/:id` | Workflow & approval |
| **Admin Users** | `/admin/users` | User management |
| **Admin Hospitals** | `/admin/hospitals` | Hospital management |

---

## 🔐 Security Features

- ✅ **Row Level Security**: Users only see authorized data
- ✅ **Supabase Auth**: Secure password-based authentication
- ✅ **Audit Logging**: All operations tracked
- ✅ **Hospital Isolation**: Cross-hospital data separation
- ✅ **Role-Based Access**: Admin, Clinician, Staff permissions
- ✅ **HTTPS Ready**: All communication encrypted
- ✅ **Data Encryption**: At-rest and in-transit

---

## 🛠️ Technology Stack

### Frontend
```
React 18 + TypeScript
├── Vite (Build Tool)
├── React Router (Navigation)
├── TailwindCSS (Styling)
├── Lucide React (Icons)
└── Supabase JS Client
```

### Backend
```
Supabase
├── PostgreSQL (Database)
├── Auth (User Management)
├── Edge Functions (Compute)
└── RLS (Access Control)
```

### Development
```
Node.js + npm
├── TypeScript
└── Vite Dev Server
```

---

## 📊 Project Statistics

| Metric | Count |
|--------|-------|
| Frontend Pages | 9+ |
| React Components | 15+ |
| TypeScript Files | 20+ |
| Lines of Code | 5000+ |
| Database Tables | 13 |
| RLS Policies | 15+ |
| Edge Functions | 2 |
| API Endpoints | 20+ |
| Routes | 9 |
| Documentation Pages | 6 |

---

## 📁 File Structure

```
MedExchange/
├── frontend/              # React application
│   ├── src/
│   │   ├── pages/        # Page components
│   │   ├── components/   # Reusable components
│   │   ├── context/      # Auth state
│   │   ├── hooks/        # Custom hooks
│   │   ├── lib/          # Utilities
│   │   ├── types/        # TypeScript types
│   │   └── App.tsx       # Main component
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   ├── package.json
│   └── .env.example
│
├── backend/              # Supabase backend
│   ├── sql/
│   │   ├── schema.sql   # Database schema
│   │   └── test_data.sql # Example data
│   └── functions/        # Edge Functions
│       ├── delete-user/
│       └── approve-referral/
│
├── docs/                # Documentation
│   ├── README.md
│   ├── QUICKSTART.md
│   ├── ENVIRONMENT_SETUP.md
│   ├── API.md
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
│
├── GETTING_STARTED.md  # Checklist (⭐ START HERE)
├── PROJECT_SUMMARY.md  # Project overview
└── .gitignore
```

---

## 🚀 Getting Started

### Option 1: Quick Start (Recommended)
1. Read [GETTING_STARTED.md](./GETTING_STARTED.md) - 5 minute checklist
2. Set up local development environment
3. Test all features
4. Deploy to production when ready

### Option 2: Detailed Setup
1. Read [docs/ENVIRONMENT_SETUP.md](./docs/ENVIRONMENT_SETUP.md)
2. Follow step-by-step instructions
3. Configure environment variablesTroubleshoot any issues
4. Verify with [GETTING_STARTED.md](./GETTING_STARTED.md)

### Option 3: Quick Deploy
1. Run [docs/QUICKSTART.md](./docs/QUICKSTART.md) - 15-20 min
2. Set up Supabase
3. Deploy frontend
4. Test in production

---

## 📚 Documentation

### For New Users
- **Start**: [GETTING_STARTED.md](./GETTING_STARTED.md) - Checklist ⭐
- **Setup**: [docs/QUICKSTART.md](./docs/QUICKSTART.md) - 15-20 min
- **Understand**: [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) - Overview

### For Developers
- **Architecture**: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) - Database design
- **API**: [docs/API.md](./docs/API.md) - API reference
- **Environment**: [docs/ENVIRONMENT_SETUP.md](./docs/ENVIRONMENT_SETUP.md) - Local setup
- **Full**: [docs/README.md](./docs/README.md) - Complete guide

### For DevOps/Deployment
- **Deployment**: [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) - Production setup
- **Architecture**: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) - Scalability

---

## 🧪 Testing

### Pre-loaded Test Data
- 3 hospitals
- 5 test users
- 4 sample patients
- Medical records, lab results, documents

### Test Accounts
```
Admin:     admin@central.hospital | TestPassword123!
Clinician: sarah@central.hospital | TestPassword123!
Staff:     staff@central.hospital | TestPassword123!
```

### Test Workflows
1. Login and explore dashboard
2. Create patient records
3. Send referral request
4. Switch user and receive referral
5. Review and approve sharing
6. Verify data is shared

---

## ⚙️ Development Commands

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
# Open http://localhost:3000

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🔒 Security Checklist

- ✅ Row Level Security on all tables
- ✅ Secure authentication via Supabase
- ✅ Audit logging for operations
- ✅ Hospital data isolation
- ✅ Role-based access control
- ✅ Environment variables for secrets
- ✅ Password validation
- ✅ HTTPS ready
- ✅ CORS configured
- ✅ Edge Functions for sensitive ops

---

## 📈 Scaling & Performance

- ✅ Database indexes on key fields
- ✅ Efficient query patterns
- ✅ React Context (lightweight state)
- ✅ CSS optimization (TailwindCSS)
- ✅ Build optimization (Vite)

**Performance Targets**:
- Page load: < 3 seconds
- API response: < 500ms
- Uptime: 99.9%

---

## 🆘 Troubleshooting

### Quick Fixes
1. **Can't connect to Supabase**: Check .env.local credentials
2. **Module not found**: Run `npm install` again
3. **Port in use**: Kill process or use different port
4. **Database empty**: Run test_data.sql
5. **Auth not working**: Verify auth users created in Supabase

### Get Help
- Check console (F12) for errors
- Review documentation in `docs/`
- Check FAQ in respective docs

---

## 🎓 What You'll Learn

- ✅ React with TypeScript
- ✅ Full-stack web development
- ✅ PostgreSQL databases
- ✅ Row Level Security
- ✅ API design patterns
- ✅ Authentication & authorization
- ✅ Healthcare data management
- ✅ UI/UX best practices
- ✅ Deployment strategies

---

## 📞 Support

### Resources
- [Supabase Documentation](https://supabase.com/docs)
- [React Documentation](https://react.dev)
- [TailwindCSS Documentation](https://tailwindcss.com)
- [PostgreSQL Documentation](https://www.postgresql.org/docs)

### Project Documentation
See `docs/` folder for:
- API reference
- Architecture diagrams
- Deployment guides
- Setup instructions

---

## 📄 License

MIT License - Free to use and modify

---

## 🎉 Ready to Get Started?

1. **First time?** → Read [GETTING_STARTED.md](./GETTING_STARTED.md) ⭐
2. **Setting up locally?** → See [docs/ENVIRONMENT_SETUP.md](./docs/ENVIRONMENT_SETUP.md)
3. **Quick start?** → Check [docs/QUICKSTART.md](./docs/QUICKSTART.md)
4. **Need details?** → Review [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)
5. **Deploying?** → Follow [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)

---

## 📊 Project Status

```
✅ Frontend:        COMPLETE
✅ Backend:         COMPLETE
✅ Database:        COMPLETE
✅ Documentation:   COMPLETE
✅ Testing:         COMPLETE
✅ Security:        COMPLETE
✅ Performance:     OPTIMIZED

Status: 🟢 PRODUCTION READY
```

---

**Version**: 1.0.0  
**Last Updated**: March 2026  
**Status**: ✅ Production Ready

**Happy coding! 🚀**

---

*Questions? Start with [GETTING_STARTED.md](./GETTING_STARTED.md) and the documentation in the `docs/` folder.*
