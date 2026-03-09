import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useReferrals } from '../hooks/useData'
import { MainLayout } from '../components/Layout'
import { Users, Building, FileText, TrendingUp } from 'lucide-react'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

interface DashboardStats {
  totalUsers: number
  totalHospitals: number
  totalPatients: number
  totalReferrals: number
}

export function DashboardPage() {

  const { user, profile, loading } = useAuth()
  const navigate = useNavigate()

  // prevent hook crash when profile not ready
  const hospitalId = profile?.hospital_id || ""

  const { referrals = [] } = useReferrals(hospitalId)

  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalHospitals: 0,
    totalPatients: 0,
    totalReferrals: 0
  })

  const [statsLoading, setStatsLoading] = useState(true)

  useEffect(() => {

    if (!profile?.hospital_id) return

    const fetchStats = async () => {

      try {

        setStatsLoading(true)

        const { count: usersCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('hospital_id', profile.hospital_id)

        const { count: hospitalsCount } = await supabase
          .from('hospitals')
          .select('*', { count: 'exact', head: true })

        const { count: patientsCount } = await supabase
          .from('patients')
          .select('*', { count: 'exact', head: true })
          .eq('hospital_id', profile.hospital_id)

        const { count: referralsCount } = await supabase
          .from('referrals')
          .select('*', { count: 'exact', head: true })
          .or(`requesting_hospital_id.eq.${profile.hospital_id},receiving_hospital_id.eq.${profile.hospital_id}`)

        setStats({
          totalUsers: usersCount || 0,
          totalHospitals: hospitalsCount || 0,
          totalPatients: patientsCount || 0,
          totalReferrals: referralsCount || 0
        })

      } catch (error) {
        console.error("Dashboard stats error:", error)
      } finally {
        setStatsLoading(false)
      }
    }

    fetchStats()

  }, [profile])



  // AUTH LOADING
  if (loading) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center h-64">
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      </MainLayout>
    )
  }

  // NOT LOGGED IN
  if (!user) {
    return <Navigate to="/login" />
  }

  // PROFILE NOT READY
  if (!profile) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center h-64">
          <p className="text-gray-500">Preparing your profile...</p>
        </div>
      </MainLayout>
    )
  }

  const recentReferrals = referrals.slice(0, 5)

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'bg-blue-500' },
    { label: 'Total Hospitals', value: stats.totalHospitals, icon: Building, color: 'bg-green-500' },
    { label: 'Total Patients', value: stats.totalPatients, icon: FileText, color: 'bg-purple-500' },
    { label: 'Total Referrals', value: stats.totalReferrals, icon: TrendingUp, color: 'bg-orange-500' }
  ]


  return (
    <MainLayout>

      <div className="space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-gray-900">
            Welcome, {profile.full_name}
          </h1>

          <p className="text-gray-600 mt-2">
            Hospital ID: <span className="font-semibold">{profile.hospital_id}</span>
          </p>
        </div>


        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          {statCards.map((stat, index) => {

            const Icon = stat.icon

            return (
              <div key={index} className="bg-white rounded-lg shadow-md p-6">

                <div className="flex items-center justify-between">

                  <div>
                    <p className="text-gray-600 text-sm font-medium">
                      {stat.label}
                    </p>

                    <p className="text-4xl font-bold text-gray-900 mt-2">
                      {statsLoading ? "..." : stat.value}
                    </p>
                  </div>

                  <div className={`${stat.color} p-4 rounded-lg text-white`}>
                    <Icon size={28} />
                  </div>

                </div>

              </div>
            )
          })}

        </div>



        {/* Recent Referrals + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">


          {/* Recent Referrals */}
          <div className="bg-white rounded-lg shadow-md p-6">

            <div className="flex items-center justify-between mb-6">

              <h2 className="text-xl font-bold text-gray-900">
                Recent Referrals
              </h2>

              <button
                onClick={() => navigate('/referrals')}
                className="text-primary-600 text-sm font-semibold hover:text-primary-700"
              >
                View All →
              </button>

            </div>


            <div className="space-y-4">

              {recentReferrals.length > 0 ? (

                recentReferrals.map((referral) => (

                  <div
                    key={referral.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition"
                    onClick={() => navigate(`/referrals/${referral.id}`)}
                  >

                    <div className="flex items-center justify-between">

                      <div>

                        <p className="font-semibold text-gray-900">
                          {referral.patient_name}
                        </p>

                        <p className="text-sm text-gray-600 mt-1">
                          {referral.reason}
                        </p>

                      </div>


                      <span
                        className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          referral.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : referral.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {referral.status.toUpperCase()}
                      </span>

                    </div>

                  </div>

                ))

              ) : (

                <p className="text-gray-500 text-center py-8">
                  No recent referrals
                </p>

              )}

            </div>

          </div>



          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">

            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Quick Actions
            </h2>

            <div className="space-y-3">

              <button
                onClick={() => navigate('/referrals/new')}
                className="w-full bg-primary-600 text-white font-semibold py-3 rounded-lg hover:bg-primary-700 transition"
              >
                Send Referral Request
              </button>


              <button
                onClick={() => navigate('/patients')}
                className="w-full bg-gray-200 text-gray-900 font-semibold py-3 rounded-lg hover:bg-gray-300 transition"
              >
                View Patients
              </button>


              {profile.role === 'admin' && (
                <>
                  <button
                    onClick={() => navigate('/admin/users')}
                    className="w-full bg-gray-200 text-gray-900 font-semibold py-3 rounded-lg hover:bg-gray-300 transition"
                  >
                    Manage Users
                  </button>

                  <button
                    onClick={() => navigate('/admin/hospitals')}
                    className="w-full bg-gray-200 text-gray-900 font-semibold py-3 rounded-lg hover:bg-gray-300 transition"
                  >
                    Manage Hospitals
                  </button>
                </>
              )}

            </div>

          </div>


        </div>

      </div>

    </MainLayout>
  )
}