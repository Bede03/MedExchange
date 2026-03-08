-- Create hospitals table
CREATE TABLE IF NOT EXISTS hospitals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  code VARCHAR(20) UNIQUE,
  location VARCHAR(255),
  contact_email VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ensure hospital code column exists for older deployments
ALTER TABLE hospitals ADD COLUMN IF NOT EXISTS code VARCHAR(20) UNIQUE;

-- Seed default hospitals if none exist
INSERT INTO hospitals (name, code, location)
SELECT 'CHUK (Centre Hospitalier Universitaire de Kigali)', 'CHUK', 'Kigali, Rwanda'
WHERE NOT EXISTS (SELECT 1 FROM hospitals WHERE name = 'CHUK (Centre Hospitalier Universitaire de Kigali)');

INSERT INTO hospitals (name, code, location)
SELECT 'King Faisal Hospital Rwanda', 'KFH', 'Kigali, Rwanda'
WHERE NOT EXISTS (SELECT 1 FROM hospitals WHERE name = 'King Faisal Hospital Rwanda');

-- Create profiles table (linked to auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'clinician', 'hospital_staff')),
  hospital_id UUID REFERENCES hospitals(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create patients table
CREATE TABLE IF NOT EXISTS patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  patient_code VARCHAR(50) UNIQUE,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(20),
  phone VARCHAR(20),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ensure patient_code exists and is unique
ALTER TABLE patients ADD COLUMN IF NOT EXISTS patient_code VARCHAR(50) UNIQUE;

-- Sequence for generating patient codes
CREATE SEQUENCE IF NOT EXISTS patient_code_seq START 1;

-- Function to generate patient_code on insert
CREATE OR REPLACE FUNCTION generate_patient_code()
RETURNS trigger AS $$
DECLARE
  hosp_code TEXT;
  seq_num INT;
BEGIN
  IF NEW.patient_code IS NOT NULL THEN
    RETURN NEW;
  END IF;

  SELECT code INTO hosp_code FROM hospitals WHERE id = NEW.hospital_id;

  IF hosp_code IS NULL THEN
    SELECT UPPER(REGEXP_REPLACE(name, '[^A-Z]', '', 'g')) INTO hosp_code
    FROM hospitals
    WHERE id = NEW.hospital_id;
  END IF;

  IF hosp_code IS NULL OR hosp_code = '' THEN
    hosp_code := 'GEN';
  END IF;

  seq_num := nextval('patient_code_seq');
  NEW.patient_code := format('RW-%s-%s', hosp_code, lpad(seq_num::text, 4, '0'));

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_patient_code ON patients;
CREATE TRIGGER set_patient_code
BEFORE INSERT ON patients
FOR EACH ROW
EXECUTE FUNCTION generate_patient_code();

-- Backfill patient codes for existing patients (if any)
DO $$
BEGIN
  UPDATE patients p
  SET patient_code = format(
    'RW-%s-%s',
    COALESCE(h.code, UPPER(REGEXP_REPLACE(h.name, '[^A-Z]', '', 'g'))),
    lpad(nextval('patient_code_seq')::text, 4, '0')
  )
  FROM hospitals h
  WHERE p.hospital_id = h.id
    AND p.patient_code IS NULL;
END;
$$;

-- Create medical_records table
CREATE TABLE IF NOT EXISTS medical_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  diagnosis TEXT NOT NULL,
  treatment TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create lab_results table
CREATE TABLE IF NOT EXISTS lab_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  test_name VARCHAR(255) NOT NULL,
  result TEXT NOT NULL,
  test_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  file_url VARCHAR(500) NOT NULL,
  file_name VARCHAR(255),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create referrals table
CREATE TABLE IF NOT EXISTS referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requesting_hospital_id UUID NOT NULL REFERENCES hospitals(id),
  receiving_hospital_id UUID NOT NULL REFERENCES hospitals(id),
  patient_id UUID REFERENCES patients(id),
  patient_name VARCHAR(255) NOT NULL,
  reason TEXT NOT NULL,
  priority VARCHAR(20) NOT NULL DEFAULT 'routine' CHECK (priority IN ('routine', 'urgent', 'emergency')),
  requested_data_types TEXT[] DEFAULT ARRAY['demographics'],
  status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'completed', 'rejected')),
  created_by_id UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create referral status history table
CREATE TABLE IF NOT EXISTS referral_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_id UUID NOT NULL REFERENCES referrals(id) ON DELETE CASCADE,
  status VARCHAR(50) NOT NULL,
  changed_by UUID REFERENCES auth.users(id),
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create shared_patient_data table
CREATE TABLE IF NOT EXISTS shared_patient_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_id UUID NOT NULL REFERENCES referrals(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  shared_by_hospital_id UUID NOT NULL REFERENCES hospitals(id),
  shared_to_hospital_id UUID NOT NULL REFERENCES hospitals(id),
  data_categories TEXT[] DEFAULT ARRAY['demographics'],
  shared_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create audit_logs table for security
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  action VARCHAR(255) NOT NULL,
  resource_type VARCHAR(100),
  resource_id UUID,
  details JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_profiles_hospital_id ON profiles(hospital_id);
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_patients_hospital_id ON patients(hospital_id);
CREATE INDEX idx_referrals_requesting_hospital ON referrals(requesting_hospital_id);
CREATE INDEX idx_referrals_receiving_hospital ON referrals(receiving_hospital_id);
CREATE INDEX idx_referrals_status ON referrals(status);
CREATE INDEX idx_referrals_patient_id ON referrals(patient_id);
CREATE INDEX idx_shared_patient_data_referral_id ON shared_patient_data(referral_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- Set up Row Level Security (RLS) policies

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_patient_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles RLS policies
CREATE POLICY "Users can view their own profile"
  ON profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles in their hospital"
  ON profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role = 'admin'
      AND hospital_id = profiles.hospital_id
    )
  );

CREATE POLICY "Users can update their own profile"
  ON profiles
  FOR UPDATE
  USING (auth.uid() = id);

-- Hospitals RLS policies
CREATE POLICY "Anyone can view hospitals"
  ON hospitals
  FOR SELECT
  USING (true);

-- Patients RLS policies
CREATE POLICY "Hospital staff can view own hospital patients"
  ON patients
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND hospital_id = patients.hospital_id
    )
  );

CREATE POLICY "Hospital staff can insert own hospital patients"
  ON patients
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND hospital_id = patients.hospital_id
    )
  );

CREATE POLICY "Hospital staff can update own hospital patients"
  ON patients
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND hospital_id = patients.hospital_id
    )
  );

-- Medical records RLS policies
CREATE POLICY "Hospital staff can view own hospital patient medical records"
  ON medical_records
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM patients p
      INNER JOIN profiles pr ON pr.hospital_id = p.hospital_id
      WHERE pr.id = auth.uid()
      AND p.id = medical_records.patient_id
    )
  );

-- Lab results RLS policies
CREATE POLICY "Hospital staff can view own hospital patient lab results"
  ON lab_results
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM patients p
      INNER JOIN profiles pr ON pr.hospital_id = p.hospital_id
      WHERE pr.id = auth.uid()
      AND p.id = lab_results.patient_id
    )
  );

-- Documents RLS policies
CREATE POLICY "Hospital staff can view own hospital patient documents"
  ON documents
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM patients p
      INNER JOIN profiles pr ON pr.hospital_id = p.hospital_id
      WHERE pr.id = auth.uid()
      AND p.id = documents.patient_id
    )
  );

-- Referrals RLS policies
CREATE POLICY "Hospitals can view referrals where they are sender or receiver"
  ON referrals
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND (
        hospital_id = referrals.requesting_hospital_id
        OR hospital_id = referrals.receiving_hospital_id
      )
    )
  );

CREATE POLICY "Clinicians can create referrals"
  ON referrals
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND hospital_id = referrals.requesting_hospital_id
      AND role IN ('clinician', 'hospital_staff', 'admin')
    )
  );

-- Referral status history RLS policies
CREATE POLICY "Hospitals can view referral status history"
  ON referral_status_history
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM referrals r
      INNER JOIN profiles p ON p.hospital_id = r.requesting_hospital_id OR p.hospital_id = r.receiving_hospital_id
      WHERE p.id = auth.uid()
      AND r.id = referral_status_history.referral_id
    )
  );

CREATE POLICY "Clinicians can insert referral status history"
  ON referral_status_history
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM referrals r
      INNER JOIN profiles p ON p.hospital_id = r.requesting_hospital_id OR p.hospital_id = r.receiving_hospital_id
      WHERE p.id = auth.uid()
      AND r.id = referral_status_history.referral_id
    )
  );

CREATE POLICY "Clinicians can update referrals they created"
  ON referrals
  FOR UPDATE
  USING (created_by_id = auth.uid());

-- Shared patient data RLS policies
CREATE POLICY "Hospitals can view shared data for their referrals"
  ON shared_patient_data
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM referrals r
      INNER JOIN profiles p ON (
        p.hospital_id = r.requesting_hospital_id
        OR p.hospital_id = r.receiving_hospital_id
      )
      WHERE p.id = auth.uid()
      AND r.id = shared_patient_data.referral_id
    )
  );

CREATE POLICY "Hospital staff can insert shared data for their referrals"
  ON shared_patient_data
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM referrals r
      INNER JOIN profiles p ON p.hospital_id = r.receiving_hospital_id
      WHERE p.id = auth.uid()
      AND r.id = shared_patient_data.referral_id
    )
  );

-- Audit logs RLS policy
CREATE POLICY "Users can view their own audit logs, admins can view all"
  ON audit_logs
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role = 'admin'
    )
  );

CREATE POLICY "Users can insert their own audit logs"
  ON audit_logs
  FOR INSERT
  WITH CHECK (user_id = auth.uid());
