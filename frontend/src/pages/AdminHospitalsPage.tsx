import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useHospitals } from '../hooks/useData'
import { MainLayout } from '../components/Layout'
import { Plus, Edit, MapPin } from 'lucide-react'
import { useState } from 'react'
import { supabase } from '../lib/supabase'

export function AdminHospitalsPage() {
  const { profile, loading: authLoading } = useAuth()
  const { hospitals, loading: hospitalsLoading } = useHospitals()
  const [showModal, setShowModal] = useState<'create' | 'edit' | null>(null)
  const [selectedHospital, setSelectedHospital] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    contactEmail: ''
  })

  if (authLoading) return <MainLayout><div>Loading...</div></MainLayout>
  if (!profile) return <Navigate to="/login" />
  if (profile.role !== 'admin') return <Navigate to="/dashboard" />

  const handleOpenCreateModal = () => {
    setFormData({ name: '', location: '', contactEmail: '' })
    setShowModal('create')
  }

  const handleOpenEditModal = (hospital: any) => {
    setSelectedHospital(hospital)
    setFormData({
      name: hospital.name,
      location: hospital.location,
      contactEmail: hospital.contact_email
    })
    setShowModal('edit')
  }

  const handleSaveHospital = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (showModal === 'create') {
        await supabase.from('hospitals').insert({
          name: formData.name,
          location: formData.location,
          contact_email: formData.contactEmail
        })
      } else if (showModal === 'edit' && selectedHospital) {
        await supabase
          .from('hospitals')
          .update({
            name: formData.name,
            location: formData.location,
            contact_email: formData.contactEmail
          })
          .eq('id', selectedHospital.id)
      }

      setShowModal(null)
      window.location.reload()
    } catch (error) {
      console.error('Error saving hospital:', error)
      alert('Error saving hospital')
    }
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Hospitals</h1>
            <p className="text-gray-600 mt-1">View and manage all hospitals in the system</p>
          </div>
          <button
            onClick={handleOpenCreateModal}
            className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            <Plus size={20} />
            <span>Add Hospital</span>
          </button>
        </div>

        {/* Hospitals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hospitalsLoading ? (
            <div className="col-span-full text-center text-gray-500 py-8">Loading hospitals...</div>
          ) : hospitals.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-8">No hospitals yet</div>
          ) : (
            hospitals.map(hospital => (
              <div key={hospital.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-primary-100 rounded-lg">
                      <MapPin className="text-primary-600" size={24} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{hospital.name}</h3>
                      <p className="text-gray-600 text-sm">{hospital.location}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleOpenEditModal(hospital)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <Edit size={18} className="text-gray-600" />
                  </button>
                </div>

                <div className="space-y-3 border-t border-gray-200 pt-4">
                  <div>
                    <p className="text-gray-600 text-sm">Contact Email</p>
                    <p className="text-gray-900 font-medium break-all">{hospital.contact_email}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Hospital ID</p>
                    <p className="text-gray-900 font-mono text-xs">{hospital.id}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Created</p>
                    <p className="text-gray-900 text-sm">{new Date(hospital.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Hospital Modal */}
      {(showModal === 'create' || showModal === 'edit') && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {showModal === 'create' ? 'Add New Hospital' : 'Edit Hospital'}
            </h2>
            <form onSubmit={handleSaveHospital} className="space-y-4">
              <input
                type="text"
                placeholder="Hospital Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <input
                type="text"
                placeholder="Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <input
                type="email"
                placeholder="Contact Email"
                value={formData.contactEmail}
                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  )
}
