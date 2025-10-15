import Link from 'next/link'

export default function Home() {
  return (
    <div className="hero min-h-screen bg-base-200">
      <div className="hero-content text-center">
        <div className="max-w-md">
          <h1 className="text-5xl font-bold">🎂 Birthday Bot</h1>
          <p className="py-6">
            Welcome to Birthday Bot! Manage birthdays and never forget important dates again.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/auth/signin" className="btn btn-primary">
              Sign In
            </Link>
            <Link href="/auth/signup" className="btn btn-outline">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}