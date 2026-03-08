import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useProfiles, useHospitals } from '../hooks/useData'
import { MainLayout } from '../components/Layout'
import { Plus, Edit, Trash2, AlertCircle } from 'lucide-react'
import { useState } from 'react'
import { supabase } from '../lib/supabase'

export function AdminUsersPage() {
  const { profile: authProfile, loading: authLoading } = useAuth()
  const { profiles, loading: profilesLoading } = useProfiles(authProfile?.hospital_id)
  const { hospitals } = useHospitals()
  const [showModal, setShowModal] = useState<'create' | 'edit' | null>(null)
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    role: 'clinician' as const,
    hospitalId: ''
  })

  if (authLoading) return <MainLayout><div>Loading...</div></MainLayout>
  if (!authProfile) return <Navigate to="/login" />
  if (authProfile.role !== 'admin') return <Navigate to="/dashboard" />

  const handleOpenCreateModal = () => {
    setFormData({ fullName: '', email: '', role: 'clinician', hospitalId: '' })
    setShowModal('create')
  }

  const handleOpenEditModal = (user: any) => {
    setSelectedUser(user)
    setFormData({
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      hospitalId: user.hospital_id
    })
    setShowModal('edit')
  }

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (showModal === 'create') {
        // For creation, we'd typically call a backend function
        // This is simplified - in production you'd validate and create auth user
        alert('User creation would be handled by backend')
      } else if (showModal === 'edit' && selectedUser) {
        // Update profile
        await supabase
          .from('profiles')
          .update({
            full_name: formData.fullName,
            role: formData.role,
            hospital_id: formData.hospitalId
          })
          .eq('id', selectedUser.id)

        setShowModal(null)
        window.location.reload()
      }
    } catch (error) {
      console.error('Error saving user:', error)
      alert('Error saving user')
    }
  }

  const handleDeleteUser = async (userId: string) => {
    try {
      // Call edge function to delete user
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-user`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
          },
          body: JSON.stringify({ userId })
        }
      )

      if (response.ok) {
        setShowDeleteConfirm(null)
        alert('User deleted successfully')
        window.location.reload()
      } else {
        alert('Error deleting user')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error deleting user')
    }
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Users</h1>
            <p className="text-gray-600 mt-1">View and manage all users in your hospital</p>
          </div>
          <button
            onClick={handleOpenCreateModal}
            className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            <Plus size={20} />
            <span>Add User</span>
          </button>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {profilesLoading ? (
            <div className="p-8 text-center text-gray-500">Loading users...</div>
          ) : profiles.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No users yet</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Role</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Hospital</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Created</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {profiles.map(user => (
                    <tr key={user.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.full_name}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full capitalize">
                          {user.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{user.hospital_id}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm space-x-3 flex">
                        <button
                          onClick={() => handleOpenEditModal(user)}
                          className="text-primary-600 font-semibold hover:text-primary-700 flex items-center space-x-1"
                        >
                          <Edit size={18} />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(user.id)}
                          className="text-red-600 font-semibold hover:text-red-700 flex items-center space-x-1"
                        >
                          <Trash2 size={18} />
                          <span>Delete</span>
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

      {/* User Modal */}
      {(showModal === 'create' || showModal === 'edit') && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {showModal === 'create' ? 'Add New User' : 'Edit User'}
            </h2>
            <form onSubmit={handleSaveUser} className="space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                disabled={showModal === 'edit'}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-50"
              />
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="clinician">Clinician</option>
                <option value="hospital_staff">Hospital Staff</option>
                <option value="admin">Admin</option>
              </select>
              <select
                value={formData.hospitalId}
                onChange={(e) => setFormData({ ...formData, hospitalId: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Select Hospital</option>
                {hospitals.map(h => (
                  <option key={h.id} value={h.id}>{h.name}</option>
                ))}
              </select>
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

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 text-center mb-2">Delete User</h2>
            <p className="text-gray-600 text-center mb-6">
              Are you sure you want to delete this user? This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteUser(showDeleteConfirm)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  )
}
