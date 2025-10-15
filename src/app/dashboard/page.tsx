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

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()
  const { addToast } = useToastContext()

  useEffect(() => {
    const getUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!session) {
          router.push('/auth/signin')
          return
        }

        // Get user profile
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()

        if (profile) {
          setUser(profile)
        }

      } catch (error) {
        console.error('Error loading user:', error)
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [router, supabase])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    addToast('Signed out successfully', 'info')
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
        <p className="ml-4">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-base-100 p-6">
      {/* Navigation */}
      <div className="navbar bg-base-200 rounded-lg mb-6">
        <div className="flex-1">
          <h1 className="text-xl font-bold">🎂 Birthday Bot</h1>
        </div>
        <div className="flex-none gap-4">
          <span className="badge badge-ghost">{user?.role}</span>
          <button onClick={handleSignOut} className="btn btn-ghost">
            Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Welcome Hero Section */}
        <div className="hero bg-gradient-to-br from-primary to-secondary text-primary-content rounded-lg p-8 mb-8">
          <div className="hero-content text-center">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Welcome to Birthday Bot! 🎉
              </h1>
              <p className="text-xl mb-6">
                Hello <strong>{user?.name}</strong>! We're excited to have you here.
              </p>
              <div className="bg-base-100 text-base-content rounded-lg p-6 mb-6">
                <p className="text-lg font-semibold mb-2">
                  Your account is currently set as <span className="badge badge-ghost">{user?.role}</span>
                </p>
                <p className="text-sm opacity-80">
                  This is a basic access level with limited permissions.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* What is Birthday Bot Section */}
        <div className="card bg-base-200 shadow-xl mb-8">
          <div className="card-body">
            <h2 className="card-title text-2xl mb-4">🤔 What is Birthday Bot?</h2>
            <div className="space-y-4">
              <p>
                <strong>Birthday Bot</strong> is a comprehensive system designed to help organizations 
                manage and celebrate birthdays and important dates for team members, friends, and family.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div className="bg-base-100 p-4 rounded-lg">
                  <h3 className="font-bold text-lg mb-2">🎯 Key Features</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Birthday reminders and notifications</li>
                    <li>Team birthday calendars</li>
                    <li>Automated birthday wishes</li>
                    <li>Gift idea tracking</li>
                    <li>Event planning tools</li>
                  </ul>
                </div>
                
                <div className="bg-base-100 p-4 rounded-lg">
                  <h3 className="font-bold text-lg mb-2">👥 Perfect For</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Companies & Teams</li>
                    <li>Family groups</li>
                    <li>Friend circles</li>
                    <li>Community organizations</li>
                    <li>Any group that celebrates together!</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Access Information Section */}
        <div className="card bg-warning shadow-xl mb-8">
          <div className="card-body">
            <h2 className="card-title text-2xl mb-4">🔒 Need More Access?</h2>
            <div className="space-y-4">
              <p>
                To get full access to Birthday Bot features and start managing birthdays, 
                you'll need additional permissions from your system administrator.
              </p>
              
              <div className="alert alert-info">
                <div>
                  <h3 className="font-bold">Current Access Level: <span className="badge badge-ghost">{user?.role}</span></h3>
                  <p className="text-sm mt-1">
                    With your current role, you can view this welcome page but cannot access 
                    the birthday management features.
                  </p>
                </div>
              </div>

              <div className="bg-base-100 text-base-content p-4 rounded-lg">
                <h3 className="font-bold text-lg mb-3">📞 How to Get Access</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="badge badge-primary mt-1">1</span>
                    <div>
                      <strong>Contact your Administrator</strong>
                      <p className="text-sm opacity-80">Reach out to your team's system administrator</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <span className="badge badge-primary mt-1">2</span>
                    <div>
                      <strong>Request Permissions</strong>
                      <p className="text-sm opacity-80">Ask for the specific access level you need</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <span className="badge badge-primary mt-1">3</span>
                    <div>
                      <strong>Wait for Approval</strong>
                      <p className="text-sm opacity-80">Your admin will upgrade your account permissions</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Role Information Section */}
        <div className="card bg-base-200 shadow-xl">
          <div className="card-body">
            <h2 className="card-title text-2xl mb-4">👑 Available Roles & Permissions</h2>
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
                    <td>Full system access</td>
                    <td>Can manage all users and system settings</td>
                  </tr>
                  <tr>
                    <td><span className="badge badge-secondary">Admin</span></td>
                    <td>User management</td>
                    <td>Can manage user roles and permissions</td>
                  </tr>
                  <tr>
                    <td><span className="badge badge-accent">Auditor</span></td>
                    <td>Read-only access</td>
                    <td>Can view system data but not modify</td>
                  </tr>
                  <tr className="bg-base-300">
                    <td><span className="badge badge-ghost">User</span></td>
                    <td>Basic access</td>
                    <td>Welcome page only - no system access</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Quick Actions for Higher Roles */}
        {(user?.role === 'developer' || user?.role === 'admin' || user?.role === 'auditor') && (
          <div className="mt-8">
            <div className="card bg-success text-success-content shadow-xl">
              <div className="card-body">
                <h2 className="card-title text-2xl mb-4">🚀 Quick Access</h2>
                <p>You have elevated permissions! Access the system features:</p>
                <div className="card-actions justify-center mt-4">
                  {user?.role === 'developer' && (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => router.push('/admin')}
                        className="btn btn-primary"
                      >
                        Admin Dashboard
                      </button>
                      <button 
                        onClick={() => router.push('/admin/users')}
                        className="btn btn-secondary"
                      >
                        Manage Users
                      </button>
                    </div>
                  )}
                  {user?.role === 'admin' && (
                    <button 
                      onClick={() => router.push('/admin')}
                      className="btn btn-primary"
                    >
                      Admin Dashboard
                    </button>
                  )}
                  {user?.role === 'auditor' && (
                    <button 
                      onClick={() => router.push('/auditor')}
                      className="btn btn-accent"
                    >
                      Auditor Dashboard
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Support Contact */}
        <div className="text-center mt-8 p-6 bg-base-200 rounded-lg">
          <h3 className="font-bold text-lg mb-2">❓ Need Help?</h3>
          <p className="mb-4">If you're not sure who your administrator is or need assistance:</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="btn btn-outline">
              📧 Contact Support
            </button>
            <button className="btn btn-outline">
              📋 View Documentation
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}