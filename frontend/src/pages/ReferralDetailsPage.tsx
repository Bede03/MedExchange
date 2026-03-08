import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { MainLayout } from '../components/Layout'
import { ArrowLeft, Check, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Hospital } from '../types'

export function ReferralDetailsPage() {
  const { id } = useParams()
  const { profile, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [referral, setReferral] = useState<any>(null)
  const [receivingHospital, setReceivingHospital] = useState<Hospital | null>(null)
  const [requestingHospital, setRequestingHospital] = useState<Hospital | null>(null)
  const [loading, setLoading] = useState(true)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [selectedPatientId, setSelectedPatientId] = useState('')
  const [patients, setPatients] = useState<any[]>([])
  const [patientDetails, setPatientDetails] = useState<any>(null)
  const [sharedData, setSharedData] = useState<any>(null)
  const [statusHistory, setStatusHistory] = useState<any[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch referral
        const { data: refData } = await supabase
          .from('referrals')
          .select('*')
          .eq('id', id)
          .single()
        
        if (refData) {
          setReferral(refData)

          // Fetch hospitals
          const { data: receivingHospData } = await supabase
            .from('hospitals')
            .select('*')
            .eq('id', refData.receiving_hospital_id)
            .single()
          setReceivingHospital(receivingHospData)

          const { data: requestingHospData } = await supabase
            .from('hospitals')
            .select('*')
            .eq('id', refData.requesting_hospital_id)
            .single()
          setRequestingHospital(requestingHospData)

          // If we're the receiving hospital, fetch their patients
          if (profile?.hospital_id === refData.receiving_hospital_id) {
            const { data: patientsData } = await supabase
              .from('patients')
              .select('*')
              .eq('hospital_id', refData.receiving_hospital_id)
            setPatients(patientsData || [])
          }

          // Check if data has been shared
          const { data: sharedDataRecord } = await supabase
            .from('shared_patient_data')
            .select('*')
            .eq('referral_id', id)
            .single()
          setSharedData(sharedDataRecord)

          // Fetch referral status history
          const { data: historyData } = await supabase
            .from('referral_status_history')
            .select('*')
            .eq('referral_id', id)
            .order('changed_at', { ascending: true })
          setStatusHistory(historyData || [])
        }
      } catch (error) {
        console.error('Error fetching referral data:', error)
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchData()
    }
  }, [id, profile?.hospital_id])

  // Fetch patient details when selected
  useEffect(() => {
    const fetchPatientDetails = async () => {
      if (!selectedPatientId) {
        setPatientDetails(null)
        return
      }

      try {
        const { data: patient } = await supabase
          .from('patients')
          .select('*')
          .eq('id', selectedPatientId)
          .single()

        if (patient) {
          // Fetch related data
          const [medicalRecords, labResults, documents] = await Promise.all([
            supabase.from('medical_records').select('*').eq('patient_id', selectedPatientId),
            supabase.from('lab_results').select('*').eq('patient_id', selectedPatientId),
            supabase.from('documents').select('*').eq('patient_id', selectedPatientId)
          ])

          setPatientDetails({
            patient,
            medicalRecords: medicalRecords.data || [],
            labResults: labResults.data || [],
            documents: documents.data || []
          })
        }
      } catch (error) {
        console.error('Error fetching patient details:', error)
      }
    }

    fetchPatientDetails()
  }, [selectedPatientId])

  const handleApproveReferral = async () => {
    try {
      // Call approve-referral edge function
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/approve-referral`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
          },
          body: JSON.stringify({
            referralId: id,
            patientId: selectedPatientId,
            userId: profile?.id
          })
        }
      )

      if (response.ok) {
        setShowConfirmModal(false)
        alert('Referral approved and data shared successfully!')
        window.location.reload()
      } else {
        alert('Error approving referral')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error approving referral')
    }
  }

  const handleRejectReferral = async () => {
    try {
      await supabase
        .from('referrals')
        .update({ status: 'rejected', updated_at: new Date().toISOString() })
        .eq('id', id)
      await supabase.from('referral_status_history').insert({
        referral_id: id,
        status: 'rejected',
        changed_by: profile?.id
      })

      if (profile) {
        await supabase.from('audit_logs').insert({
          user_id: profile.id,
          action: 'REJECT_REFERRAL',
          resource_type: 'referral',
          resource_id: id,
          details: { reason: referral?.reason }
        })
      }
      alert('Referral rejected')
      navigate('/referrals')
    } catch (error) {
      console.error('Error:', error)
      alert('Error rejecting referral')
    }
  }

  if (authLoading || loading) return <MainLayout><div>Loading...</div></MainLayout>
  if (!profile) return <Navigate to="/login" />
  if (!referral) return <MainLayout><div>Referral not found</div></MainLayout>

  const isReceivingHospital = profile.hospital_id === referral.receiving_hospital_id

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/referrals')}
            className="flex items-center space-x-2 text-primary-600 font-semibold hover:text-primary-700"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Referral Details</h1>
            <p className="text-gray-600 mt-1">ID: {id}</p>
          </div>
        </div>

        {/* Referral Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Referral Information</h2>
            <div className="space-y-4">
              <div>
                <p className="text-gray-600 text-sm">Patient Name</p>
                <p className="text-gray-900 font-semibold">{referral.patient_name}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">From Hospital</p>
                <p className="text-gray-900 font-semibold">{requestingHospital?.name}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">To Hospital</p>
                <p className="text-gray-900 font-semibold">{receivingHospital?.name}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Reason for Referral</p>
                <p className="text-gray-900 font-semibold">{referral.reason}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Priority</p>
                <p className="text-gray-900 font-semibold capitalize">{referral.priority}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Status</p>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  referral.status === 'completed' ? 'bg-green-100 text-green-700' :
                  referral.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                  referral.status === 'rejected' ? 'bg-red-100 text-red-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {referral.status.toUpperCase()}
                </span>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Requested Data Types</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {referral.requested_data_types.map((type: string) => (
                    <span key={type} className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full capitalize">
                      {type.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Shared Data Preview */}
          {sharedData && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Shared Data</h2>
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-700 font-semibold flex items-center">
                    <Check size={20} className="mr-2" />
                    Data shared on {new Date(sharedData.shared_at).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Data Categories Shared</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {sharedData.data_categories.map((category: string) => (
                      <span key={category} className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full capitalize">
                        {category.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Status History</h2>
            {statusHistory.length === 0 ? (
              <p className="text-gray-600">No status updates yet.</p>
            ) : (
              <ul className="space-y-2">
                {statusHistory.map(entry => (
                  <li key={entry.id} className="border border-gray-200 rounded-lg p-4">
                    <p className="text-gray-800 font-semibold capitalize">{entry.status}</p>
                    <p className="text-gray-600 text-sm">
                      By: {entry.changed_by ?? 'Unknown'} on {new Date(entry.changed_at).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Actions for Receiving Hospital */}
        {isReceivingHospital && referral.status === 'pending' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Action Required</h2>
            <p className="text-gray-600 mb-6">
              Select a patient record to review and share with the requesting hospital.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Patient Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Select Patient to Share
                </label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">-- Choose a patient --</option>
                  {patients.map(patient => (
                    <option key={patient.id} value={patient.id}>
                      {patient.first_name} {patient.last_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col space-y-3 justify-end">
                <button
                  onClick={() => setShowConfirmModal(true)}
                  disabled={!selectedPatientId}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                >
                  <Check size={20} />
                  <span>Send Patient Information</span>
                </button>
                <button
                  onClick={handleRejectReferral}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                >
                  <X size={20} />
                  <span>Reject Request</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Patient Details Preview */}
        {patientDetails && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Patient: {patientDetails.patient.first_name} {patientDetails.patient.last_name}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Demographics */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Demographics</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-gray-600 text-sm">Date of Birth</p>
                    <p className="text-gray-900">{patientDetails.patient.date_of_birth}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Gender</p>
                    <p className="text-gray-900 capitalize">{patientDetails.patient.gender}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Phone</p>
                    <p className="text-gray-900">{patientDetails.patient.phone}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Address</p>
                    <p className="text-gray-900">{patientDetails.patient.address}</p>
                  </div>
                </div>
              </div>

              {/* Medical Records */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Medical History ({patientDetails.medicalRecords.length})</h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {patientDetails.medicalRecords.map((record: any) => (
                    <div key={record.id} className="border border-gray-200 rounded p-3">
                      <p className="font-medium text-gray-900">{record.diagnosis}</p>
                      <p className="text-sm text-gray-600">{record.treatment}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lab Results */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Lab Results ({patientDetails.labResults.length})</h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {patientDetails.labResults.map((result: any) => (
                    <div key={result.id} className="border border-gray-200 rounded p-3">
                      <p className="font-medium text-gray-900">{result.test_name}</p>
                      <p className="text-sm text-gray-600">{result.result}</p>
                      <p className="text-xs text-gray-500">{result.test_date}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Documents */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Documents ({patientDetails.documents.length})</h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {patientDetails.documents.map((doc: any) => (
                    <div key={doc.id} className="border border-gray-200 rounded p-3">
                      <p className="font-medium text-gray-900 truncate">{doc.file_name}</p>
                      <a href={doc.file_url} className="text-primary-600 text-sm hover:text-primary-700">
                        View →
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && patientDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Confirm Data Sharing</h2>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-blue-700 font-semibold mb-2">The following patient information will be shared:</p>
              <ul className="text-blue-700 text-sm space-y-1 ml-4">
                <li>• Demographics (name, DOB, gender, contact info)</li>
                <li>• Medical History ({patientDetails.medicalRecords.length} records)</li>
                <li>• Lab Results ({patientDetails.labResults.length} results)</li>
                <li>• Documents ({patientDetails.documents.length} files)</li>
              </ul>
            </div>

            <div className="space-y-4 mb-6">
              <h3 className="font-semibold text-gray-900">Patient Details to Share:</h3>
              
              {/* Demographics */}
              <div className="border border-gray-200 rounded-lg p-4">
                <p className="font-semibold text-gray-900 mb-3">Demographics</p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Name</p>
                    <p className="text-gray-900 font-medium">{patientDetails.patient.first_name} {patientDetails.patient.last_name}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">DOB</p>
                    <p className="text-gray-900 font-medium">{patientDetails.patient.date_of_birth}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Gender</p>
                    <p className="text-gray-900 font-medium capitalize">{patientDetails.patient.gender}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Phone</p>
                    <p className="text-gray-900 font-medium">{patientDetails.patient.phone}</p>
                  </div>
                </div>
              </div>

              {/* Summary of medical data */}
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="border border-gray-200 rounded-lg p-3">
                  <p className="text-gray-600">Medical Records</p>
                  <p className="text-2xl font-bold text-gray-900">{patientDetails.medicalRecords.length}</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-3">
                  <p className="text-gray-600">Lab Results</p>
                  <p className="text-2xl font-bold text-gray-900">{patientDetails.labResults.length}</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-3">
                  <p className="text-gray-600">Documents</p>
                  <p className="text-2xl font-bold text-gray-900">{patientDetails.documents.length}</p>
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleApproveReferral}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                Confirm & Share
              </button>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  )
}
