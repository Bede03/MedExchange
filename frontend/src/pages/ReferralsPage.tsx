import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useReferrals } from '../hooks/useData'
import { MainLayout } from '../components/Layout'
import { Plus, Eye } from 'lucide-react'
import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useHospitals } from '../hooks/useData'

export function ReferralsPage() {
  const { profile, loading: authLoading } = useAuth()
  const { referrals } = useReferrals(profile?.hospital_id)
  const { hospitals } = useHospitals()
  const navigate = useNavigate()
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    patientName: '',
    receivingHospitalId: '',
    reason: '',
    priority: 'routine',
    requestedDataTypes: [] as string[]
  })

  if (authLoading) return <MainLayout><div>Loading...</div></MainLayout>
  if (!profile) return <Navigate to="/login" />

  const handleDataTypeChange = (type: string) => {
    setFormData(prev => ({
      ...prev,
      requestedDataTypes: prev.requestedDataTypes.includes(type)
        ? prev.requestedDataTypes.filter(t => t !== type)
        : [...prev.requestedDataTypes, type]
    }))
  }

  const handleCreateReferral = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const { data: newReferral, error: createError } = await supabase
        .from('referrals')
        .insert({
          requesting_hospital_id: profile.hospital_id,
          receiving_hospital_id: formData.receivingHospitalId,
          patient_name: formData.patientName,
          reason: formData.reason,
          priority: formData.priority,
          requested_data_types: formData.requestedDataTypes,
          created_by_id: profile.id,
          status: 'pending'
        })
        .select()
        .single()

      if (createError || !newReferral) throw createError || new Error('Failed to create referral')

      await supabase.from('referral_status_history').insert({
        referral_id: newReferral.id,
        status: 'pending',
        changed_by: profile.id
      })

      await supabase.from('audit_logs').insert({
        user_id: profile.id,
        action: 'CREATE_REFERRAL',
        resource_type: 'referral',
        resource_id: newReferral.id,
        details: { priority: formData.priority }
      })

      setShowModal(false)
      setFormData({ patientName: '', receivingHospitalId: '', reason: '', priority: 'routine', requestedDataTypes: [] })
      window.location.reload()
    } catch (error) {
      console.error('Error creating referral:', error)
      alert('Error creating referral')
    }
  }

  const sentReferrals = referrals.filter(r => r.requesting_hospital_id === profile.hospital_id)
  const receivedReferrals = referrals.filter(r => r.receiving_hospital_id === profile.hospital_id)

  return (
    <MainLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Referral Requests</h1>
            <p className="text-gray-600 mt-1">Manage patient referral requests</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            <Plus size={20} />
            <span>New Referral</span>
          </button>
        </div>

        {/* Sent Requests */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">Sent Requests</h2>
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {sentReferrals.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No sent referrals</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Patient Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">To Hospital</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Priority</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Reason</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Created</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {sentReferrals.map(referral => (
                      <tr key={referral.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{referral.patient_name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{referral.receiving_hospital?.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 capitalize">{referral.priority}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{referral.reason}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            referral.status === 'completed' ? 'bg-green-100 text-green-700' :
                            referral.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {referral.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(referral.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => navigate(`/referrals/${referral.id}`)}
                            className="flex items-center space-x-1 text-primary-600 font-semibold hover:text-primary-700"
                          >
                            <Eye size={18} />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Received Requests */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">Received Requests</h2>
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {receivedReferrals.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No received referrals</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Patient Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">From Hospital</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Priority</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Reason</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Received</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {receivedReferrals.map(referral => (
                      <tr key={referral.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{referral.patient_name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{referral.requesting_hospital?.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 capitalize">{referral.priority}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{referral.reason}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            referral.status === 'completed' ? 'bg-green-100 text-green-700' :
                            referral.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {referral.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(referral.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => navigate(`/referrals/${referral.id}`)}
                            className="flex items-center space-x-1 text-primary-600 font-semibold hover:text-primary-700"
                          >
                            <Eye size={18} />
                            <span>Review</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* New Referral Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Create Referral Request</h2>
            <form onSubmit={handleCreateReferral} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Patient Name</label>
                <input
                  type="text"
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Patient Name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Receiving Hospital</label>
                <select
                  value={formData.receivingHospitalId}
                  onChange={(e) => setFormData({ ...formData, receivingHospitalId: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">Select Hospital</option>
                  {hospitals.filter(h => h.id !== profile.hospital_id).map(h => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Reason for Referral</label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  required
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Reason for referral"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="routine">Routine</option>
                  <option value="urgent">Urgent</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Requested Data Types</label>
                <div className="space-y-2">
                  {['demographics', 'medical_history', 'lab_results', 'documents'].map(type => (
                    <label key={type} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.requestedDataTypes.includes(type)}
                        onChange={() => handleDataTypeChange(type)}
                        className="w-4 h-4 text-primary-600 rounded"
                      />
                      <span className="ml-3 text-gray-700 capitalize">{type.replace('_', ' ')}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                  Send Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  )
}
