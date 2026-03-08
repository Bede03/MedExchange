// Type definitions for MedExchange system

export type UserRole = 'admin' | 'clinician' | 'hospital_staff'

export interface Profile {
  id: string
  full_name: string
  email: string
  role: UserRole
  hospital_id: string
  created_at: string
  updated_at: string
}

export interface Hospital {
  id: string
  name: string
  location: string
  contact_email: string
  created_at: string
  updated_at: string
}

export interface Patient {
  id: string
  hospital_id: string
  patient_code?: string
  first_name: string
  last_name: string
  date_of_birth: string
  gender: 'male' | 'female' | 'other'
  phone: string
  address: string
  created_at: string
  updated_at: string
}

export interface MedicalRecord {
  id: string
  patient_id: string
  diagnosis: string
  treatment: string
  notes: string
  created_at: string
  updated_at: string
}

export interface LabResult {
  id: string
  patient_id: string
  test_name: string
  result: string
  test_date: string
  created_at: string
  updated_at: string
}

export interface Document {
  id: string
  patient_id: string
  file_url: string
  file_name: string
  description: string
  created_at: string
  updated_at: string
}

export type ReferralStatus = 'pending' | 'approved' | 'completed' | 'rejected'

export interface Referral {
  id: string
  requesting_hospital_id: string
  receiving_hospital_id: string
  patient_name: string
  patient_id?: string
  reason: string
  priority: 'routine' | 'urgent' | 'emergency'
  requested_data_types: string[]
  status: ReferralStatus
  created_at: string
  updated_at: string
  created_by_id: string
}

export interface SharedPatientData {
  id: string
  referral_id: string
  patient_id: string
  shared_by_hospital_id: string
  shared_to_hospital_id: string
  shared_at: string
  data_categories: string[]
}

export interface AuthUser {
  id: string
  email: string
  email_confirmed_at?: string
  phone?: string
  confirmed_at?: string
  last_sign_in_at?: string
  app_metadata?: Record<string, unknown>
  user_metadata?: Record<string, unknown>
  identities?: unknown[]
  created_at: string
  updated_at: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface SignupData {
  full_name: string
  email: string
  password: string
  hospital_id: string
  role: UserRole
}

export interface AuthState {
  user: AuthUser | null
  profile: Profile | null
  loading: boolean
  error: string | null
}
