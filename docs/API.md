# MedExchange API Documentation

## Supabase Edge Functions

### 1. delete-user

**Endpoint**: `/functions/v1/delete-user`

**Method**: POST

**Description**: Deletes a user from the system (Admin only)

**Request Body**:
```json
{
  "userId": "uuid-of-user-to-delete"
}
```

**Response** (Success):
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

**Response** (Error):
```json
{
  "error": "Error message"
}
```

**Example**:
```typescript
const response = await fetch(
  `${SUPABASE_URL}/functions/v1/delete-user`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify({ userId: 'user-uuid' })
  }
)
```

### 2. approve-referral

**Endpoint**: `/functions/v1/approve-referral`

**Method**: POST

**Description**: Approves a referral and shares patient data

**Request Body**:
```json
{
  "referralId": "uuid-of-referral",
  "patientId": "uuid-of-patient-to-share"
}
```

**Response** (Success):
```json
{
  "success": true,
  "message": "Referral approved and data shared"
}
```

**Response** (Error):
```json
{
  "error": "Error message"
}
```

**What Happens**:
1. Creates a `shared_patient_data` record
2. Updates referral status to `completed`
3. Logs the action in audit_logs
4. Patient data becomes accessible to requesting hospital

## Frontend API Calls

### Authentication

```typescript
import { supabase } from '@/lib/supabase'

// Login
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password'
})

// Signup
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password'
})

// Logout
const { error } = await supabase.auth.signOut()
```

### Database Queries

```typescript
// Get profiles
const { data, error } = await supabase
  .from('profiles')
  .select('*')
  .eq('hospital_id', hospitalId)

// Get patients
const { data, error } = await supabase
  .from('patients')
  .select('*')
  .eq('hospital_id', hospitalId)

// Create referral
const { data, error } = await supabase
  .from('referrals')
  .insert({
    requesting_hospital_id: fromHospitalId,
    receiving_hospital_id: toHospitalId,
    patient_name: 'John Doe',
    reason: 'Specialist consultation',
    requested_data_types: ['demographics', 'medical_history'],
    created_by_id: userId,
    status: 'pending'
  })

// Get referrals for hospital
const { data, error } = await supabase
  .from('referrals')
  .select(`
    *,
    requesting_hospital:hospitals!requesting_hospital_id(name),
    receiving_hospital:hospitals!receiving_hospital_id(name)
  `)
  .or(`requesting_hospital_id.eq.${hospitalId},receiving_hospital_id.eq.${hospitalId}`)
```

## Database Schema Reference

### Hospitals
```sql
CREATE TABLE hospitals (
  id UUID PRIMARY KEY
  name VARCHAR(255) NOT NULL
  location VARCHAR(255)
  contact_email VARCHAR(255)
  created_at TIMESTAMP
  updated_at TIMESTAMP
)
```

### Profiles
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY (linked to auth.users)
  full_name VARCHAR(255)
  email VARCHAR(255)
  role VARCHAR(50) ['admin' | 'clinician' | 'hospital_staff']
  hospital_id UUID (foreign key)
  created_at TIMESTAMP
  updated_at TIMESTAMP
)
```

### Patients
```sql
CREATE TABLE patients (
  id UUID PRIMARY KEY
  hospital_id UUID (foreign key)
  first_name VARCHAR(255)
  last_name VARCHAR(255)
  date_of_birth DATE
  gender VARCHAR(20)
  phone VARCHAR(20)
  address TEXT
  created_at TIMESTAMP
  updated_at TIMESTAMP
)
```

### Referrals
```sql
CREATE TABLE referrals (
  id UUID PRIMARY KEY
  requesting_hospital_id UUID (foreign key)
  receiving_hospital_id UUID (foreign key)
  patient_id UUID (foreign key, optional)
  patient_name VARCHAR(255)
  reason TEXT
  requested_data_types TEXT[]
  status VARCHAR(50) ['pending' | 'approved' | 'completed' | 'rejected']
  created_by_id UUID (foreign key)
  created_at TIMESTAMP
  updated_at TIMESTAMP
)
```

### Shared Patient Data
```sql
CREATE TABLE shared_patient_data (
  id UUID PRIMARY KEY
  referral_id UUID (foreign key)
  patient_id UUID (foreign key)
  shared_by_hospital_id UUID (foreign key)
  shared_to_hospital_id UUID (foreign key)
  data_categories TEXT[]
  shared_at TIMESTAMP
)
```

## RLS Policies

All tables have Row Level Security enabled. Key policies:

- Users can only view/edit their own hospital's data
- Admins can view all data for their hospital
- Referrals visible to both hospitals involved
- Shared data only accessible to referral participants

## Error Handling

Common error codes:

- `400`: Bad Request (missing fields)
- `401`: Unauthorized (invalid token)
- `403`: Forbidden (insufficient permissions due to RLS)
- `404`: Not Found (resource doesn't exist)
- `500`: Server Error

Example error response:
```json
{
  "error": "Invalid request",
  "code": "INVALID_REQUEST",
  "status": 400
}
```

## Rate Limiting

- API calls are subject to Supabase default rate limits
- Edge Functions have cold start times (first call may be slower)
- Recommended: Implement client-side caching for frequently accessed data

## Security Best Practices

1. Always validate input on both client and server
2. Use parameterized queries (already implemented)
3. Verify user permissions before operations
4. Log sensitive operations (audit logs)
5. Use HTTPS only
6. Rotate API keys regularly
7. Never expose service role key in frontend

## Performance Tips

1. Use select() to limit returned columns
2. Add appropriate indexes (done in schema)
3. Implement pagination for large datasets
4. Cache hospital/role data in context
5. Use useCallback for expensive operations

---

**Last Updated**: March 2026
