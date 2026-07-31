'use client'

import { Clock, CheckCircle, XCircle, Truck, Package, RefreshCw } from 'lucide-react'

interface OrderStatusBadgeProps {
  status: string
  paymentStatus?: string
  size?: 'sm' | 'md'
}

export default function OrderStatusBadge({ status, paymentStatus, size = 'md' }: OrderStatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'pending':
        return {
          bg: 'bg-yellow-100',
          text: 'text-yellow-700',
          border: 'border-yellow-200',
          icon: Clock,
          label: 'Pendiente'
        }
      case 'processing':
        return {
          bg: 'bg-blue-100',
          text: 'text-blue-700',
          border: 'border-blue-200',
          icon: RefreshCw,
          label: 'Procesando'
        }
      case 'paid':
        return {
          bg: 'bg-green-100',
          text: 'text-green-700',
          border: 'border-green-200',
          icon: CheckCircle,
          label: 'Pagado'
        }
      case 'shipped':
        return {
          bg: 'bg-purple-100',
          text: 'text-purple-700',
          border: 'border-purple-200',
          icon: Truck,
          label: 'Enviado'
        }
      case 'delivered':
        return {
          bg: 'bg-emerald-100',
          text: 'text-emerald-700',
          border: 'border-emerald-200',
          icon: Package,
          label: 'Entregado'
        }
      case 'cancelled':
        return {
          bg: 'bg-red-100',
          text: 'text-red-700',
          border: 'border-red-200',
          icon: XCircle,
          label: 'Cancelado'
        }
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-700',
          border: 'border-gray-200',
          icon: Clock,
          label: status
        }
    }
  }

  const getPaymentStatusConfig = () => {
    if (!paymentStatus) return null
    
    switch (paymentStatus) {
      case 'approved':
        return {
          bg: 'bg-green-100',
          text: 'text-green-700',
          label: 'Pago aprobado'
        }
      case 'pending':
        return {
          bg: 'bg-yellow-100',
          text: 'text-yellow-700',
          label: 'Pago pendiente'
        }
      case 'rejected':
        return {
          bg: 'bg-red-100',
          text: 'text-red-700',
          label: 'Pago rechazado'
        }
      default:
        return null
    }
  }

  const config = getStatusConfig()
  const Icon = config.icon
  const paymentConfig = getPaymentStatusConfig()

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm'
  }

  return (
    <div className="flex items-center gap-2">
      <span className={`inline-flex items-center gap-1.5 rounded-full ${config.bg} ${config.text} ${config.border} border ${sizeClasses[size]}`}>
        <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />
        {config.label}
      </span>
      
      {paymentConfig && (
        <span className={`inline-flex items-center rounded-full ${paymentConfig.bg} ${paymentConfig.text} px-2 py-0.5 text-xs border ${config.border}`}>
          {paymentConfig.label}
        </span>
      )}
    </div>
  )
}