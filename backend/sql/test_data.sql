-- Example test data for MedExchange

-- Insert test hospitals
INSERT INTO hospitals (id, name, location, contact_email) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Central Medical Hospital', 'New York, NY', 'admin@central.hospital'),
('550e8400-e29b-41d4-a716-446655440002', 'Riverside Health Center', 'Boston, MA', 'admin@riverside.hospital'),
('550e8400-e29b-41d4-a716-446655440003', 'City Care Hospital', 'Los Angeles, CA', 'admin@citycare.hospital');

-- Insert test users (requires creating auth users first in Supabase)
-- This example assumes user IDs already exist in auth.users
INSERT INTO profiles (id, full_name, email, role, hospital_id) VALUES
('550e8400-e29b-41d4-a716-446655440010', 'Dr. John Admin', 'admin@central.hospital', 'admin', '550e8400-e29b-41d4-a716-446655440001'),
('550e8400-e29b-41d4-a716-446655440011', 'Dr. Sarah Clinician', 'sarah@central.hospital', 'clinician', '550e8400-e29b-41d4-a716-446655440001'),
('550e8400-e29b-41d4-a716-446655440012', 'John Staff', 'staff@central.hospital', 'hospital_staff', '550e8400-e29b-41d4-a716-446655440001'),
('550e8400-e29b-41d4-a716-446655440013', 'Dr. Mike Clinician', 'mike@riverside.hospital', 'clinician', '550e8400-e29b-41d4-a716-446655440002'),
('550e8400-e29b-41d4-a716-446655440014', 'Lisa Admin', 'admin@riverside.hospital', 'admin', '550e8400-e29b-41d4-a716-446655440002');

-- Insert test patients
INSERT INTO patients (id, hospital_id, first_name, last_name, date_of_birth, gender, phone, address) VALUES
('650e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'John', 'Smith', '1980-05-15', 'male', '555-0101', '123 Main St, NYC'),
('650e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'Jane', 'Doe', '1985-08-22', 'female', '555-0102', '456 Oak Ave, NYC'),
('650e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440002', 'Robert', 'Johnson', '1975-03-10', 'male', '555-0103', '789 Elm St, Boston'),
('650e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440002', 'Emma', 'Wilson', '1990-11-30', 'female', '555-0104', '321 Pine Rd, Boston');

-- Insert test medical records
INSERT INTO medical_records (id, patient_id, diagnosis, treatment, notes) VALUES
('750e8400-e29b-41d4-a716-446655440001', '650e8400-e29b-41d4-a716-446655440001', 'Hypertension', 'Lisinopril 10mg daily', 'Patient responding well to treatment'),
('750e8400-e29b-41d4-a716-446655440002', '650e8400-e29b-41d4-a716-446655440001', 'Type 2 Diabetes', 'Metformin 500mg twice daily', 'Blood glucose levels stable'),
('750e8400-e29b-41d4-a716-446655440003', '650e8400-e29b-41d4-a716-446655440002', 'Asthma', 'Albuterol inhaler as needed', 'Mild intermittent asthma'),
('750e8400-e29b-41d4-a716-446655440004', '650e8400-e29b-41d4-a716-446655440003', 'Coronary Artery Disease', 'Aspirin 81mg daily, Atorvastatin 40mg', 'Stable condition, regular monitoring');

-- Insert test lab results
INSERT INTO lab_results (id, patient_id, test_name, result, test_date) VALUES
('850e8400-e29b-41d4-a716-446655440001', '650e8400-e29b-41d4-a716-446655440001', 'Blood Glucose (Fasting)', '125 mg/dL', '2024-03-01'),
('850e8400-e29b-41d4-a716-446655440002', '650e8400-e29b-41d4-a716-446655440001', 'Hemoglobin A1C', '6.8%', '2024-03-01'),
('850e8400-e29b-41d4-a716-446655440003', '650e8400-e29b-41d4-a716-446655440002', 'Complete Blood Count', 'Normal', '2024-03-02'),
('850e8400-e29b-41d4-a716-446655440004', '650e8400-e29b-41d4-a716-446655440003', 'Lipid Panel', 'Total Cholesterol 210 mg/dL', '2024-03-03');

-- Insert test referrals (non-pending ones for demo)
INSERT INTO referrals (id, requesting_hospital_id, receiving_hospital_id, patient_name, patient_id, reason, requested_data_types, status, created_by_id) VALUES
('950e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'John Smith', '650e8400-e29b-41d4-a716-446655440001', 'Cardiology consultation', ARRAY['demographics', 'medical_history', 'lab_results'], 'pending', '550e8400-e29b-41d4-a716-446655440011'),
('950e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'Robert Johnson', '650e8400-e29b-41d4-a716-446655440003', 'Second opinion on treatment plan', ARRAY['demographics', 'medical_history'], 'completed', '550e8400-e29b-41d4-a716-446655440013');

-- Insert sample shared patient data
INSERT INTO shared_patient_data (id, referral_id, patient_id, shared_by_hospital_id, shared_to_hospital_id, data_categories) VALUES
('a50e8400-e29b-41d4-a716-446655440001', '950e8400-e29b-41d4-a716-446655440002', '650e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', ARRAY['demographics', 'medical_history']);
