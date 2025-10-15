'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import { useToastContext } from '@/components/providers/ToastProvider'

export default function ResetPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()
  const { addToast } = useToastContext()

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/update-password`,
      })

      if (error) {
        addToast(error.message, 'error')
      } else {
        setSuccess(true)
        addToast('Password reset instructions sent to your email', 'success')
      }
    } catch (error) {
      addToast('An unexpected error occurred', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 p-4">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title justify-center">Reset Password</h2>
          
          {success ? (
            <div className="text-center">
              <div className="alert alert-success mb-4">
                <span>✅ Check your email for password reset instructions</span>
              </div>
              <p className="mb-4">
                We've sent a password reset link to <strong>{email}</strong>.
              </p>
              <Link href="/auth/signin" className="btn btn-primary w-full">
                Back to Sign In
              </Link>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-600 text-center mb-4">
                Enter your email address and we'll send you instructions to reset your password.
              </p>

              <form onSubmit={handleResetPassword}>
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Email Address</span>
                  </label>
                  <input
                    type="email"
                    className="input input-bordered"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Enter your email"
                  />
                </div>

                <div className="form-control mt-6">
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Sending...' : 'Send Reset Instructions'}
                  </button>
                </div>
              </form>

              <div className="text-center mt-4">
                <Link href="/auth/signin" className="link link-hover">
                  Remember your password? Sign In
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}