# MedExchange - Architecture & Database Design

## System Architecture

### Three-Tier Architecture

```
┌─────────────────────────────────────┐
│     Client Layer (Frontend)          │
│  React + TypeScript + TailwindCSS   │
│  - UI Components                    │
│  - State Management (Context)       │
│  - Routing                          │
└────────────┬────────────────────────┘
             │ HTTP/HTTPS
     ┌───────▼────────┐
     │   REST/RPC API  │
     │  (Supabase)     │
     └───────┬────────┘
             │
┌────────────▼──────────────────────┐
│   Application Layer               │
│  Supabase Edge Functions:         │
│  - delete-user                    │
│  - approve-referral               │
│  - Data validation                │
│  - Business logic                 │
└────────────┬─────────────────────┘
             │
┌────────────▼──────────────────────┐
│   Data Layer (Backend)            │
│  PostgreSQL + Row Level Security  │
│  - Tables                         │
│  - Indexes                        │
│  - Policies                       │
└───────────────────────────────────┘
```

## Database Schema Diagram

```
hospitals
├── id (UUID)
├── name
├── location
└── contact_email
    ↑
    │ (1 to Many)
    │
profiles
├── id (UUID → auth.users)
├── full_name
├── email
├── role
└── hospital_id
    │
    │ (1 to Many, Admin relation)
    └─────────────────────────────┐
                                   │
patients                           │
├── id (UUID)                      │
├── hospital_id ─────────────┐     │
├── first_name               │     │
├── last_name                │     │
├── date_of_birth            │     │
├── gender                   │     │
├── phone                    │     │
└── address                  │     │
    │                        │     │
    ├─ medical_records       │     │
    ├─ lab_results           │     │
    └─ documents             │     │
         ↓                   │     │
    (1 to Many)             │     │
         ↓                   │     │
referrals ◄─────────────────┘     │
├── id (UUID)                      │
├── requesting_hospital_id ────►───┼─ (Many to One, Hospital A)
├── receiving_hospital_id ─────────┼─ (Many to One, Hospital B)
├── patient_id                     │
├── patient_name                   │
├── reason                         │
├── requested_data_types[]         │
└── status                         │
    │                              │
    └─ shared_patient_data         │
        ├── id (UUID)              │
        ├── referral_id            │
        ├── patient_id             │
        ├── shared_by_hospital_id ─┘
        ├── shared_to_hospital_id ────┐
        ├── data_categories[]         │
        └── shared_at                 │
                                      │
             ◄────────────────────────┘
```

## Data Flow: Referral Request Workflow

```
Step 1: USER INITIATES REQUEST
┌──────────────────────────────┐
│ Clinician at Hospital A       │
│ Fills Referral Form:          │
│ - Patient Name                │
│ - Receiving Hospital (B)      │
│ - Reason                      │
│ - Data Types                  │
└─────────────┬────────────────┘
              │
              ▼
Step 2: CREATED IN DATABASE
┌──────────────────────────────┐
│ INSERT into referrals         │
│ status = 'PENDING'            │
│ created_by_id = clinician_id  │
├──────────────────────────────┤
│ RLS Check:                    │
│ ✓ User belongs to Hospital A  │
│ ✓ Can create referral         │
└─────────────┬────────────────┘
              │
              ▼
Step 3: RECEIVED BY HOSPITAL B
┌──────────────────────────────┐
│ Hospital B Dashboard          │
│ Shows in "Received Requests"  │
│ Status: PENDING               │
└─────────────┬────────────────┘
              │
              ▼
Step 4: REVIEW & SELECT PATIENT
┌──────────────────────────────┐
│ Hospital B Staff:             │
│ 1. Opens referral details     │
│ 2. Selects patient from list  │
│ 3. Reviews all data           │
│ 4. Sees confirmation modal    │
├──────────────────────────────┤
│ RLS Check:                    │
│ ✓ Patient belongs to Hospital B
│ ✓ User belongs to Hospital B  │
└─────────────┬────────────────┘
              │
              ▼
Step 5: CONFIRM & SHARE
┌──────────────────────────────┐
│ Edge Function:                │
│ approve-referral              │
├──────────────────────────────┤
│ Actions:                      │
│ 1. Create shared_patient_data │
│ 2. Update referral status →   │
│    'COMPLETED'                │
│ 3. Log in audit_logs          │
├──────────────────────────────┤
│ RLS Check:                    │
│ ✓ Hospital B can share        │
│ ✓ Data categories match       │
└─────────────┬────────────────┘
              │
              ▼
Step 6: DATA ACCESSIBLE
┌──────────────────────────────┐
│ Hospital A:                   │
│ Can now view shared patient   │
│ data in Patient Details       │
│ - Demographics                │
│ - Medical History             │
│ - Lab Results                 │
│ - Documents                   │
├──────────────────────────────┤
│ RLS Check:                    │
│ ✓ Shared via referral         │
│ ✓ Hospital A is recipient     │
│ ✓ View permissions granted    │
└──────────────────────────────┘
```

## Security Model: Row Level Security (RLS)

### Profiles Policy
```sql
-- User can view own profile
WHERE auth.uid() = id

-- Admin can view all profiles in hospital
WHERE EXISTS (
  SELECT 1 FROM profiles
  WHERE id = auth.uid()
  AND role = 'admin'
  AND hospital_id = profiles.hospital_id
)
```

### Patients Policy
```sql
-- Hospital staff can view own hospital's patients
WHERE EXISTS (
  SELECT 1 FROM profiles
  WHERE id = auth.uid()
  AND hospital_id = patients.hospital_id
)
```

### Referrals Policy
```sql
-- Hospitals can view referrals where they're involved
WHERE EXISTS (
  SELECT 1 FROM profiles
  WHERE id = auth.uid()
  AND (
    hospital_id = referrals.requesting_hospital_id
    OR hospital_id = referrals.receiving_hospital_id
  )
)
```

### Shared Patient Data Policy
```sql
-- Only referral participants can view shared data
WHERE EXISTS (
  SELECT 1 FROM referrals r
  INNER JOIN profiles p ON (
    p.hospital_id = r.requesting_hospital_id
    OR p.hospital_id = r.receiving_hospital_id
  )
  WHERE p.id = auth.uid()
  AND r.id = shared_patient_data.referral_id
)
```

## Indexes for Performance

```sql
CREATE INDEX idx_profiles_hospital_id ON profiles(hospital_id);
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_patients_hospital_id ON patients(hospital_id);
CREATE INDEX idx_referrals_requesting_hospital ON referrals(requesting_hospital_id);
CREATE INDEX idx_referrals_receiving_hospital ON referrals(receiving_hospital_id);
CREATE INDEX idx_referrals_status ON referrals(status);
CREATE INDEX idx_referrals_patient_id ON referrals(patient_id);
CREATE INDEX idx_shared_patient_data_referral_id ON shared_patient_data(referral_id);
```

## Data Isolation

### Hospital Isolation
- Each hospital only sees their own patients
- Each user only sees their own hospital's data
- Cross-hospital sharing only via referral system

### Role-Based Access
```
Admin:
- View all users in hospital
- Create/edit/delete users
- Manage hospital info
- View audit logs

Clinician:
- View own hospital's patients
- Create referral requests
- Approve incoming referrals
- Send patient information

Hospital Staff:
- View own hospital's patients
- Support referral process
- View patient details
- Limited admin features
```

## Audit Trail

All sensitive operations logged:
```
audit_logs:
├── user_id (who performed action)
├── action (create, update, delete, share)
├── resource_type (patient, referral, user)
├── resource_id (what was operated on)
├── details (JSON with extra info)
└── created_at (when)
```

## Scalability Considerations

### Current Capacity
- 1000s of users per hospital
- 10000s of patients
- 100000s of referrals

### Optimization Strategies
1. **Database**: Indexes on frequently queried columns
2. **Caching**: Context API for user/hospital data
3. **Pagination**: Implement for large result sets
4. **Search**: Full-text search on patient names
5. **Archival**: Old referrals moved to archive table

### Future Scaling
- Read replicas for analytics
- Caching layer (Redis)
- Sharding by hospital ID
- Microservices for specialized functions

---

**Version**: 1.0.0  
**Last Updated**: March 2026
