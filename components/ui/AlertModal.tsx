'use client'

import { useEffect } from 'react'
import Modal from './Modal'
import { CheckCircle, XCircle, AlertCircle, Info } from 'lucide-react'

interface AlertModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  message: string
  type?: 'success' | 'error' | 'warning' | 'info'
  autoClose?: number // tiempo en ms, 0 para no auto-cerrar
}

export default function AlertModal({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  autoClose = 3000
}: AlertModalProps) {
  useEffect(() => {
    if (isOpen && autoClose > 0) {
      const timer = setTimeout(() => {
        onClose()
      }, autoClose)
      return () => clearTimeout(timer)
    }
  }, [isOpen, autoClose, onClose])

  const typeStyles = {
    success: {
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      borderColor: 'border-green-200'
    },
    error: {
      icon: XCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      borderColor: 'border-red-200'
    },
    warning: {
      icon: AlertCircle,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      borderColor: 'border-yellow-200'
    },
    info: {
      icon: Info,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      borderColor: 'border-blue-200'
    }
  }

  const styles = typeStyles[type]
  const Icon = styles.icon

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="sm">
      <div className={`flex items-start gap-4 p-2`}>
        <div className={`flex-shrink-0 ${styles.bgColor} rounded-full p-2`}>
          <Icon className={`w-6 h-6 ${styles.color}`} />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
          <p className="text-sm text-gray-600">{message}</p>
        </div>
      </div>
    </Modal>
  )
}