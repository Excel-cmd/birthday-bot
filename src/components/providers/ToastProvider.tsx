'use client'

import { createContext, useContext } from 'react'
import { ToastContainer } from '@/components/ui/ToastContainer'
import { useToast, Toast } from '@/hooks/useToast'

interface ToastContextType {
  addToast: (message: string, type?: Toast['type'], duration?: number) => string
  removeToast: (id: string) => void
  clearToasts: () => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { toasts, addToast, removeToast, clearToasts } = useToast()

  return (
    <ToastContext.Provider value={{ addToast, removeToast, clearToasts }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  )
}

export const useToastContext = () => {
  const context = useContext(ToastContext)
  if (context === undefined) {
    throw new Error('useToastContext must be used within a ToastProvider')
  }
  return context
}