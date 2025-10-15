import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ToastProvider } from '@/components/providers/ToastProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Birthday Bot',
  description: 'Manage birthdays with ease',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-theme="corporate">
      <body className={inter.className}>
        <ToastProvider>
          <div className="min-h-screen bg-base-100">
            {children}
          </div>
        </ToastProvider>
      </body>
    </html>
  )
}