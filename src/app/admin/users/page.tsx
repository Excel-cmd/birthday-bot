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

// Helper function to shorten IDs for display
const shortenId = (id: string) => {
  return id ? `${id.substring(0, 8)}...` : 'N/A'
}

// Check if current user can modify target user's role
const canModifyRole = (currentUser: User | null, targetUser: User): boolean => {
  if (!currentUser) return false
  
  // No one can modify their own role
  if (currentUser.id === targetUser.id) return false
  
  // Developers can modify anyone (except themselves)
  if (currentUser.role === 'developer') return true
  
  // Admins can only modify non-developer users
  if (currentUser.role === 'admin' && targetUser.role !== 'developer') return true
  
  // Auditors and regular users cannot modify anyone
  return false
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()
  const { addToast } = useToastContext()

  useEffect(() => {
    const checkAccessAndLoadUsers = async () => {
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

        // Both developers and admins can access this page
        if (!currentUserProfile || (currentUserProfile.role !== 'developer' && currentUserProfile.role !== 'admin')) {
          addToast('Access denied. Admin privileges required.', 'error')
          router.push('/dashboard')
          return
        }

        setCurrentUser(currentUserProfile)

        // Load all users
        const { data: allUsers, error } = await supabase
          .from('user_profiles')
          .select('*')
          .order('created_at', { ascending: false })

        if (error) {
          addToast('Failed to load users', 'error')
          console.error('Load error:', error)
        }

        if (allUsers) {
          setUsers(allUsers)
        }

      } catch (error) {
        console.error('Error:', error)
        addToast('An unexpected error occurred', 'error')
      } finally {
        setLoading(false)
      }
    }

    checkAccessAndLoadUsers()
  }, [router, supabase, addToast])

  const updateUserRole = async (userId: string, newRole: string) => {
    setUpdating(userId)
    
    try {
      const userToUpdate = users.find(u => u.id === userId)
      
      // Double-check permissions
      if (!userToUpdate || !currentUser) {
        addToast('Invalid user data', 'error')
        return
      }

      if (!canModifyRole(currentUser, userToUpdate)) {
        addToast('You do not have permission to modify this user', 'error')
        return
      }

      const { data, error } = await supabase
        .from('user_profiles')
        .update({ role: newRole })
        .eq('id', userId)
        .select()

      if (error) {
        console.error('Update error details:', error)
        addToast(`Failed to update role: ${error.message}`, 'error')
        return
      }

      // Update local state
      setUsers(users.map(user => 
        user.id === userId ? { ...user, role: newRole } : user
      ))

      addToast(
        `Updated ${userToUpdate.name} to ${newRole} role`, 
        'success'
      )
    } catch (error) {
      console.error('Error updating role:', error)
      addToast('Failed to update user role', 'error')
    } finally {
      setUpdating(null)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    addToast('Signed out successfully', 'info')
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
        <p className="ml-4">Loading users...</p>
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
            onClick={() => router.push('/admin')}
            className="btn btn-ghost"
          >
            Admin Dashboard
          </button>
          <button onClick={handleSignOut} className="btn btn-ghost">
            Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">User Management</h2>
          <p className="text-gray-600">
            {currentUser?.role === 'developer' 
              ? 'Manage all user roles and permissions' 
              : 'Manage non-developer user roles only'
            }
          </p>
          <p className="text-sm text-warning mt-1">
            Current User: {currentUser?.name} ({currentUser?.role})
          </p>
        </div>

        {/* Users Table */}
        <div className="card bg-base-200 shadow-xl">
          <div className="card-body">
            <div className="overflow-x-auto">
              <table className="table table-zebra w-full">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Current Role</th>
                    <th>Change Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => {
                    const canModify = canModifyRole(currentUser, user)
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
                          <select
                            className={`select select-bordered select-sm ${!canModify ? 'select-disabled' : ''}`}
                            value={user.role}
                            onChange={(e) => updateUserRole(user.id, e.target.value)}
                            disabled={!canModify || updating === user.id}
                          >
                            <option value="user">User</option>
                            <option value="auditor">Auditor</option>
                            <option value="admin">Admin</option>
                            <option value="developer">Developer</option>
                          </select>
                          
                          {updating === user.id && (
                            <span className="loading loading-spinner loading-xs ml-2"></span>
                          )}
                          
                          {!canModify && (
                            <div className="text-xs mt-1">
                              {isCurrentUser ? (
                                <span className="text-warning">Cannot change your own role</span>
                              ) : user.role === 'developer' && currentUser?.role === 'admin' ? (
                                <span className="text-error">Cannot modify developer roles</span>
                              ) : (
                                <span className="text-gray-500">No permission</span>
                              )}
                            </div>
                          )}
                        </td>
                        <td>
                          {isCurrentUser ? (
                            <span className="badge badge-outline badge-info">Current User</span>
                          ) : canModify ? (
                            <span className="badge badge-outline badge-success">Editable</span>
                          ) : (
                            <span className="badge badge-outline badge-error">Restricted</span>
                          )}
                        </td>
                        <td>
                          {new Date(user.created_at).toLocaleDateString()}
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

        {/* Permission Legend */}
        <div className="mt-6">
          <div className="card bg-base-200 shadow-xl">
            <div className="card-body">
              <h3 className="card-title">🔐 Permission Rules</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="badge badge-primary">Developer</span>
                  <span>→ Can modify all users (except themselves)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="badge badge-secondary">Admin</span>
                  <span>→ Can modify users and auditors only (not developers)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="badge badge-accent">Auditor</span>
                  <span>→ Read-only access (cannot modify anyone)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="badge badge-ghost">User</span>
                  <span>→ No admin access</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-warning">⚠️</span>
                  <span>No one can change their own role</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}