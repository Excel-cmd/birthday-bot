'use client'

import { Toast, useToast } from '@/hooks/useToast'

interface ToastContainerProps {
  toasts: Toast[]
  onRemove: (id: string) => void
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  const getToastClass = (type: Toast['type']) => {
    switch (type) {
      case 'success':
        return 'alert-success'
      case 'error':
        return 'alert-error'
      case 'warning':
        return 'alert-warning'
      case 'info':
        return 'alert-info'
      default:
        return 'alert-info'
    }
  }

  const getToastIcon = (type: Toast['type']) => {
    switch (type) {
      case 'success':
        return '✅'
      case 'error':
        return '❌'
      case 'warning':
        return '⚠️'
      case 'info':
        return 'ℹ️'
      default:
        return 'ℹ️'
    }
  }

  return (
    <div className="toast toast-top toast-end z-50">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`alert ${getToastClass(toast.type)} shadow-lg mb-2 animate-in slide-in-from-right-8 duration-300`}
        >
          <div className="flex items-start gap-3">
            <span className="text-lg">{getToastIcon(toast.type)}</span>
            <span className="flex-1">{toast.message}</span>
            <button
              className="btn btn-ghost btn-xs"
              onClick={() => onRemove(toast.id)}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}