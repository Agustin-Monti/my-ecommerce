'use client'

import { ShoppingBag, Clock, CheckCircle, XCircle, TrendingUp } from 'lucide-react'

interface OrderStatsProps {
  stats: {
    total: number
    pending: number
    processing: number
    paid: number
    shipped: number
    delivered: number
    cancelled: number
    revenue: number
  }
}

export default function OrderStats({ stats }: OrderStatsProps) {
  const formatPrice = (price: number) => {
    return price.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const cards = [
    {
      title: 'Total pedidos',
      value: stats.total,
      icon: ShoppingBag,
      color: 'bg-blue-600',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-600'
    },
    {
      title: 'Pendientes',
      value: stats.pending,
      icon: Clock,
      color: 'bg-yellow-600',
      bgColor: 'bg-yellow-100',
      textColor: 'text-yellow-600'
    },
    {
      title: 'Procesando',
      value: stats.processing,
      icon: TrendingUp,
      color: 'bg-orange-600',
      bgColor: 'bg-orange-100',
      textColor: 'text-orange-600'
    },
    {
      title: 'Pagados',
      value: stats.paid,
      icon: CheckCircle,
      color: 'bg-green-600',
      bgColor: 'bg-green-100',
      textColor: 'text-green-600'
    },
    {
      title: 'Enviados',
      value: stats.shipped,
      icon: TrendingUp,
      color: 'bg-purple-600',
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-600'
    },
    {
      title: 'Entregados',
      value: stats.delivered,
      icon: CheckCircle,
      color: 'bg-green-600',
      bgColor: 'bg-green-100',
      textColor: 'text-green-600'
    },
    {
      title: 'Cancelados',
      value: stats.cancelled,
      icon: XCircle,
      color: 'bg-red-600',
      bgColor: 'bg-red-100',
      textColor: 'text-red-600'
    },
    {
      title: 'Ingresos totales',
      value: `$${formatPrice(stats.revenue)}`,
      icon: TrendingUp,
      color: 'bg-blue-600',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-600'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <div
            key={index}
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 ${card.bgColor} rounded-lg`}>
                <Icon className={`w-6 h-6 ${card.textColor}`} />
              </div>
              <span className="text-2xl font-bold text-gray-900">{card.value}</span>
            </div>
            <p className="text-sm text-gray-600">{card.title}</p>
          </div>
        )
      })}
    </div>
  )
}