import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { MainLayout } from '../components/Layout'
import { ArrowLeft, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Patient, MedicalRecord, LabResult, Document, SharedPatientData } from '../types'

export function PatientDetailsPage() {
  const { id } = useParams()
  const { profile, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [patient, setPatient] = useState<Patient | null>(null)
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([])
  const [labResults, setLabResults] = useState<LabResult[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [sharedData, setSharedData] = useState<SharedPatientData[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'demographics' | 'medical' | 'labs' | 'documents' | 'shared'>('demographics')

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch patient
        const { data: patientData } = await supabase
          .from('patients')
          .select('*')
          .eq('id', id)
          .single()
        setPatient(patientData)

        // Audit log: view patient record
        if (patientData && profile) {
          try {
            await supabase.from('audit_logs').insert({
              user_id: profile.id,
              action: 'VIEW_PATIENT_RECORD',
              resource_type: 'patient',
              resource_id: id,
              details: { hospital_id: profile.hospital_id }
            })
          } catch {
            // ignore audit log failures
          }
        }

        // Fetch medical records
        const { data: medicalData } = await supabase
          .from('medical_records')
          .select('*')
          .eq('patient_id', id)
        setMedicalRecords(medicalData || [])

        // Fetch lab results
        const { data: labData } = await supabase
          .from('lab_results')
          .select('*')
          .eq('patient_id', id)
        setLabResults(labData || [])

        // Fetch documents
        const { data: docData } = await supabase
          .from('documents')
          .select('*')
          .eq('patient_id', id)
        setDocuments(docData || [])

        // Fetch shared data
        const { data: sharedDataData } = await supabase
          .from('shared_patient_data')
          .select('*')
          .eq('patient_id', id)
        setSharedData(sharedDataData || [])
      } catch (error) {
        console.error('Error fetching patient data:', error)
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchData()
    }
  }, [id])

  if (authLoading || loading) return <MainLayout><div>Loading...</div></MainLayout>
  if (!profile) return <Navigate to="/login" />
  if (!patient) return <MainLayout><div>Patient not found</div></MainLayout>

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/patients')}
            className="flex items-center space-x-2 text-primary-600 font-semibold hover:text-primary-700"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {patient.first_name} {patient.last_name}
            </h1>
            <p className="text-gray-600 mt-1">Patient Code: {patient.patient_code ?? 'N/A'}</p>
            <p className="text-gray-600 mt-1">Patient ID: {patient.id}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md border-b border-gray-200">
          <div className="flex border-b border-gray-200">
            {['demographics', 'medical', 'labs', 'documents', 'shared'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-6 py-4 font-semibold transition ${
                  activeTab === tab
                    ? 'text-primary-600 border-b-2 border-primary-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Demographics Tab */}
        {activeTab === 'demographics' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Demographics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-gray-600 text-sm">First Name</p>
                <p className="text-gray-900 font-semibold">{patient.first_name}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Last Name</p>
                <p className="text-gray-900 font-semibold">{patient.last_name}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Date of Birth</p>
                <p className="text-gray-900 font-semibold">{patient.date_of_birth}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Gender</p>
                <p className="text-gray-900 font-semibold capitalize">{patient.gender}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Phone</p>
                <p className="text-gray-900 font-semibold">{patient.phone}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Address</p>
                <p className="text-gray-900 font-semibold">{patient.address}</p>
              </div>
            </div>
          </div>
        )}

        {/* Medical Records Tab */}
        {activeTab === 'medical' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Medical History</h2>
              <button className="flex items-center space-x-2 px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm">
                <Plus size={16} />
                <span>Add Record</span>
              </button>
            </div>
            {medicalRecords.length === 0 ? (
              <div className="bg-white rounded-lg p-6 text-center text-gray-500">
                No medical records
              </div>
            ) : (
              medicalRecords.map(record => (
                <div key={record.id} className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="font-semibold text-gray-900">{record.diagnosis}</h3>
                  <p className="text-gray-600 mt-2">{record.treatment}</p>
                  {record.notes && <p className="text-gray-500 text-sm mt-2">{record.notes}</p>}
                </div>
              ))
            )}
          </div>
        )}

        {/* Lab Results Tab */}
        {activeTab === 'labs' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Lab Results</h2>
              <button className="flex items-center space-x-2 px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm">
                <Plus size={16} />
                <span>Add Result</span>
              </button>
            </div>
            {labResults.length === 0 ? (
              <div className="bg-white rounded-lg p-6 text-center text-gray-500">
                No lab results
              </div>
            ) : (
              labResults.map(result => (
                <div key={result.id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">{result.test_name}</h3>
                      <p className="text-gray-600 mt-1">Result: {result.result}</p>
                    </div>
                    <p className="text-gray-500 text-sm">{result.test_date}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Documents Tab */}
        {activeTab === 'documents' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Documents</h2>
              <button className="flex items-center space-x-2 px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm">
                <Plus size={16} />
                <span>Upload Document</span>
              </button>
            </div>
            {documents.length === 0 ? (
              <div className="bg-white rounded-lg p-6 text-center text-gray-500">
                No documents
              </div>
            ) : (
              documents.map(doc => (
                <div key={doc.id} className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="font-semibold text-gray-900">{doc.file_name}</h3>
                  {doc.description && <p className="text-gray-600 mt-2">{doc.description}</p>}
                  <a href={doc.file_url} className="text-primary-600 font-semibold hover:text-primary-700 mt-3 inline-block">
                    Download File →
                  </a>
                </div>
              ))
            )}
          </div>
        )}

        {/* Shared Data Tab */}
        {activeTab === 'shared' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Shared Data</h2>
            {sharedData.length === 0 ? (
              <p className="text-center text-gray-500">No shared data</p>
            ) : (
              <div className="space-y-4">
                {sharedData.map(share => (
                  <div key={share.id} className="border border-gray-200 rounded-lg p-4">
                    <p className="font-semibold text-gray-900">Shared on: {new Date(share.shared_at).toLocaleDateString()}</p>
                    <p className="text-gray-600 text-sm mt-1">Data categories: {share.data_categories.join(', ')}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  )
}
