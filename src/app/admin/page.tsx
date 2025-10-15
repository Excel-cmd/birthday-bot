'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { useToastContext } from '@/components/providers/ToastProvider'

interface UserStats {
  total: number
  developers: number
  admins: number
  auditors: number
  users: number
}

export default function AdminDashboard() {
  const [userStats, setUserStats] = useState<UserStats>({
    total: 0,
    developers: 0,
    admins: 0,
    auditors: 0,
    users: 0
  })
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const router = useRouter()
  const supabase = createClient()
  const { addToast } = useToastContext()

  useEffect(() => {
    const checkAccessAndLoadStats = async () => {
      try {
        // Get current user session
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!session) {
          router.push('/auth/signin')
          return
        }

        // Get current user profile to check role
        const { data: currentUserProfile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()

        if (!currentUserProfile || (currentUserProfile.role !== 'developer' && currentUserProfile.role !== 'admin')) {
          addToast('Access denied. Admin privileges required.', 'error')
          router.push('/dashboard')
          return
        }

        setCurrentUser(currentUserProfile)

        // Load user statistics
        const { data: allUsers } = await supabase
          .from('user_profiles')
          .select('*')

        if (allUsers) {
          const stats: UserStats = {
            total: allUsers.length,
            developers: allUsers.filter(u => u.role === 'developer').length,
            admins: allUsers.filter(u => u.role === 'admin').length,
            auditors: allUsers.filter(u => u.role === 'auditor').length,
            users: allUsers.filter(u => u.role === 'user').length
          }
          setUserStats(stats)
        }

      } catch (error) {
        console.error('Error:', error)
        addToast('Failed to load admin dashboard', 'error')
      } finally {
        setLoading(false)
      }
    }

    checkAccessAndLoadStats()
  }, [router, supabase, addToast])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    addToast('Signed out successfully', 'info')
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
        <p className="ml-4">Loading admin dashboard...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-base-100 p-6">
      {/* Navigation */}
      <div className="navbar bg-base-200 rounded-lg mb-6">
        <div className="flex-1">
          <h1 className="text-xl font-bold">🎂 Birthday Bot Admin</h1>
        </div>
        <div className="flex-none gap-4">
          <span className="badge badge-primary">{currentUser?.role}</span>
          <button 
            onClick={() => router.push('/dashboard')}
            className="btn btn-ghost"
          >
            User Dashboard
          </button>
          <button onClick={handleSignOut} className="btn btn-ghost">
            Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Admin Dashboard</h2>
          <p className="text-gray-600">Manage your Birthday Bot system</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Total Users</div>
            <div className="stat-value text-primary">{userStats.total}</div>
          </div>
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Developers</div>
            <div className="stat-value text-secondary">{userStats.developers}</div>
          </div>
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Admins</div>
            <div className="stat-value text-accent">{userStats.admins}</div>
          </div>
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Auditors</div>
            <div className="stat-value text-info">{userStats.auditors}</div>
          </div>
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Users</div>
            <div className="stat-value text-neutral">{userStats.users}</div>
          </div>
        </div>

        {/* Admin Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* User Management Card - For both Developer and Admin */}
          <div className="card bg-base-200 shadow-xl">
            <div className="card-body">
              <h3 className="card-title">👥 User Management</h3>
              <p className="text-sm text-gray-600">
                {currentUser?.role === 'developer' 
                  ? 'Manage all user roles and permissions' 
                  : 'View and manage non-developer user roles'
                }
              </p>
              <div className="card-actions justify-end mt-4">
                <button 
                  onClick={() => router.push('/admin/users')}
                  className="btn btn-primary w-full"
                >
                  Manage Users
                </button>
              </div>
            </div>
          </div>

          {/* System Overview Card */}
          <div className="card bg-base-200 shadow-xl">
            <div className="card-body">
              <h3 className="card-title">📊 System Overview</h3>
              <p className="text-sm text-gray-600">
                View system statistics, activity logs, and performance metrics.
              </p>
              <div className="card-actions justify-end mt-4">
                <button 
                  className="btn btn-secondary w-full"
                  disabled
                >
                  Coming Soon
                </button>
              </div>
            </div>
          </div>

          {/* Settings Card */}
          <div className="card bg-base-200 shadow-xl">
            <div className="card-body">
              <h3 className="card-title">⚙️ System Settings</h3>
              <p className="text-sm text-gray-600">
                Configure system-wide settings, notifications, and preferences.
              </p>
              <div className="card-actions justify-end mt-4">
                <button 
                  className="btn btn-accent w-full"
                  disabled
                >
                  Coming Soon
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mt-8">
          <div className="card bg-base-200 shadow-xl">
            <div className="card-body">
              <h3 className="card-title">📈 Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button 
                  onClick={() => router.push('/admin/users')}
                  className="btn btn-outline justify-start"
                >
                  <span>👥</span>
                  <span className="flex-1 text-left">
                    <div className="font-semibold">Manage Users</div>
                    <div className="text-xs text-gray-500">
                      {currentUser?.role === 'developer' 
                        ? 'Change all roles and permissions' 
                        : 'Manage non-developer users'
                      }
                    </div>
                  </span>
                </button>

                <button 
                  className="btn btn-outline justify-start"
                  disabled
                >
                  <span>📧</span>
                  <span className="flex-1 text-left">
                    <div className="font-semibold">Send Announcement</div>
                    <div className="text-xs text-gray-500">Notify all users</div>
                  </span>
                </button>

                <button 
                  className="btn btn-outline justify-start"
                  disabled
                >
                  <span>📊</span>
                  <span className="flex-1 text-left">
                    <div className="font-semibold">View Reports</div>
                    <div className="text-xs text-gray-500">System analytics</div>
                  </span>
                </button>

                <button 
                  className="btn btn-outline justify-start"
                  disabled
                >
                  <span>🔐</span>
                  <span className="flex-1 text-left">
                    <div className="font-semibold">Security Logs</div>
                    <div className="text-xs text-gray-500">Audit user activity</div>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Role Information */}
        <div className="mt-8">
          <div className="card bg-base-200 shadow-xl">
            <div className="card-body">
              <h3 className="card-title">ℹ️ Role Information</h3>
              <div className="overflow-x-auto">
                <table className="table table-zebra w-full">
                  <thead>
                    <tr>
                      <th>Role</th>
                      <th>Permissions</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><span className="badge badge-primary">Developer</span></td>
                      <td>Full system access + User management</td>
                      <td>Can manage all users and system settings</td>
                    </tr>
                    <tr>
                      <td><span className="badge badge-secondary">Admin</span></td>
                      <td>User management (except developers)</td>
                      <td>Can manage non-developer users only</td>
                    </tr>
                    <tr>
                      <td><span className="badge badge-accent">Auditor</span></td>
                      <td>Read-only access</td>
                      <td>Can view system data but not modify</td>
                    </tr>
                    <tr>
                      <td><span className="badge badge-ghost">User</span></td>
                      <td>Basic access</td>
                      <td>Can only view their own data</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}