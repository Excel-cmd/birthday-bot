'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { useToastContext } from '@/components/providers/ToastProvider'

interface User {
  id: string
  email: string
  name: string
  role: string
  created_at: string
}

interface SystemStats {
  totalUsers: number
  usersByRole: {
    developer: number
    admin: number
    auditor: number
    user: number
  }
  recentSignups: number
}

export default function AuditorPage() {
  const [users, setUsers] = useState<User[]>([])
  const [systemStats, setSystemStats] = useState<SystemStats>({
    totalUsers: 0,
    usersByRole: {
      developer: 0,
      admin: 0,
      auditor: 0,
      user: 0
    },
    recentSignups: 0
  })
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const router = useRouter()
  const supabase = createClient()
  const { addToast } = useToastContext()

  useEffect(() => {
    const checkAccessAndLoadData = async () => {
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

        // Only auditors can access this page
        if (!currentUserProfile || currentUserProfile.role !== 'auditor') {
          addToast('Access denied. Auditor privileges required.', 'error')
          router.push('/dashboard')
          return
        }

        setCurrentUser(currentUserProfile)

        // Load all users (read-only)
        const { data: allUsers, error } = await supabase
          .from('user_profiles')
          .select('*')
          .order('created_at', { ascending: false })

        if (error) {
          addToast('Failed to load system data', 'error')
          console.error('Load error:', error)
        }

        if (allUsers) {
          setUsers(allUsers)
          
          // Calculate statistics
          const stats: SystemStats = {
            totalUsers: allUsers.length,
            usersByRole: {
              developer: allUsers.filter(u => u.role === 'developer').length,
              admin: allUsers.filter(u => u.role === 'admin').length,
              auditor: allUsers.filter(u => u.role === 'auditor').length,
              user: allUsers.filter(u => u.role === 'user').length
            },
            recentSignups: allUsers.filter(u => {
              const sevenDaysAgo = new Date()
              sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
              return new Date(u.created_at) > sevenDaysAgo
            }).length
          }
          setSystemStats(stats)
        }

      } catch (error) {
        console.error('Error:', error)
        addToast('An unexpected error occurred', 'error')
      } finally {
        setLoading(false)
      }
    }

    checkAccessAndLoadData()
  }, [router, supabase, addToast])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    addToast('Signed out successfully', 'info')
    router.push('/')
  }

  // Helper function to shorten IDs for display
  const shortenId = (id: string) => {
    return id ? `${id.substring(0, 8)}...` : 'N/A'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
        <p className="ml-4">Loading auditor dashboard...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-base-100 p-6">
      {/* Navigation */}
      <div className="navbar bg-base-200 rounded-lg mb-6">
        <div className="flex-1">
          <h1 className="text-xl font-bold">🎂 Birthday Bot - Auditor Panel</h1>
        </div>
        <div className="flex-none gap-4">
          <span className="badge badge-accent">Auditor</span>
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
          <h2 className="text-3xl font-bold mb-2">Auditor Dashboard</h2>
          <p className="text-gray-600">Read-only access to system data and analytics</p>
          <p className="text-sm text-info mt-1">
            Auditor: {currentUser?.name} - Viewing system data only
          </p>
        </div>

        {/* System Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Total Users</div>
            <div className="stat-value text-primary">{systemStats.totalUsers}</div>
            <div className="stat-desc">All system users</div>
          </div>
          
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Recent Signups</div>
            <div className="stat-value text-secondary">{systemStats.recentSignups}</div>
            <div className="stat-desc">Last 7 days</div>
          </div>
          
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Admins</div>
            <div className="stat-value text-accent">{systemStats.usersByRole.admin}</div>
            <div className="stat-desc">Administrative users</div>
          </div>
          
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-title">Developers</div>
            <div className="stat-value text-info">{systemStats.usersByRole.developer}</div>
            <div className="stat-desc">System developers</div>
          </div>
        </div>

        {/* Role Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="card bg-base-200 shadow-xl">
            <div className="card-body">
              <h3 className="card-title">📊 Role Distribution</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="badge badge-primary">Developers</span>
                  <span className="font-semibold">{systemStats.usersByRole.developer}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="badge badge-secondary">Admins</span>
                  <span className="font-semibold">{systemStats.usersByRole.admin}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="badge badge-accent">Auditors</span>
                  <span className="font-semibold">{systemStats.usersByRole.auditor}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="badge badge-ghost">Users</span>
                  <span className="font-semibold">{systemStats.usersByRole.user}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card bg-base-200 shadow-xl">
            <div className="card-body">
              <h3 className="card-title">ℹ️ Auditor Information</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-success">👁️</span>
                  <span>Read-only access to system data</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-warning">📊</span>
                  <span>Can view analytics and statistics</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-error">🚫</span>
                  <span>Cannot modify any user data</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-error">🚫</span>
                  <span>Cannot change any user roles</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Users Table - Read Only */}
        <div className="card bg-base-200 shadow-xl">
          <div className="card-body">
            <div className="flex justify-between items-center mb-4">
              <h3 className="card-title">👥 System Users (Read-Only)</h3>
              <span className="badge badge-outline badge-info">View Only</span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="table table-zebra w-full">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>User ID</th>
                    <th>Joined</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => {
                    const isCurrentUser = user.id === currentUser?.id
                    
                    return (
                      <tr key={user.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="avatar placeholder">
                              <div className="bg-neutral text-neutral-content rounded-full w-8">
                                <span className="text-xs">
                                  {user.name?.charAt(0).toUpperCase() || 'U'}
                                </span>
                              </div>
                            </div>
                            <div>
                              <div className="font-bold">{user.name}</div>
                              {isCurrentUser && (
                                <div className="text-xs text-primary">(You)</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>{user.email}</td>
                        <td>
                          <span className={`badge ${
                            user.role === 'developer' ? 'badge-primary' :
                            user.role === 'admin' ? 'badge-secondary' :
                            user.role === 'auditor' ? 'badge-accent' : 'badge-ghost'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td>
                          <code className="text-xs bg-base-300 px-2 py-1 rounded">
                            {shortenId(user.id)}
                          </code>
                        </td>
                        <td>
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                        <td>
                          {isCurrentUser ? (
                            <span className="badge badge-outline badge-info">Current User</span>
                          ) : (
                            <span className="badge badge-outline">View Only</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {users.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500">No users found</p>
              </div>
            )}
          </div>
        </div>

        {/* Auditor Notice */}
        <div className="mt-6">
          <div className="alert alert-info">
            <div>
              <h3 className="font-bold">🔍 Auditor Access Level</h3>
              <div className="text-sm mt-2">
                <p>As an <strong>Auditor</strong>, you have <strong>read-only access</strong> to system data.</p>
                <p className="mt-1">You can view analytics, user information, and system statistics but cannot make any changes.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}