'use client'

import { Users, UserCheck, UserCog, UserX, TrendingUp } from 'lucide-react'

interface UserStatsProps {
  stats: {
    total: number
    active: number
    admins: number
    inactive: number
  }
}

export default function UserStats({ stats }: UserStatsProps) {
  const cards = [
        {
            title: 'Total Usuarios',
            value: stats.total,
            icon: Users,
            iconColor: '#3b82f6',  // azul
            change: '+12%',
            changeType: 'positive'
        },
        {
            title: 'Usuarios Activos',
            value: stats.active,
            icon: UserCheck,
            iconColor: '#10b981',  // verde
            change: '+8%',
            changeType: 'positive'
        },
        {
            title: 'Administradores',
            value: stats.admins,
            icon: UserCog,
            iconColor: '#8b5cf6',  // morado
            change: '2 nuevos',
            changeType: 'neutral'
        },
        {
            title: 'Inactivos',
            value: stats.inactive,
            icon: UserX,
            iconColor: '#ef4444',  // rojo
            change: '-3%',
            changeType: 'negative'
        }
    ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <div
            key={index}
            className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200"
          >
            <div className="p-6">
              {/* Header con ícono y badge */}
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-gray-50 rounded-xl">
                    <Icon 
                        className="w-6 h-6" 
                        style={{ color: card.iconColor }} 
                    />
                </div>
                <span className={`text-xs font-medium px-3 py-1.5 rounded-full ${
                  card.changeType === 'positive' ? 'bg-green-50 text-green-700' :
                  card.changeType === 'negative' ? 'bg-red-50 text-red-700' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {card.change}
                </span>
              </div>
              
              {/* Valor y título */}
              <div className="space-y-2">
                <p className="text-3xl font-bold text-gray-900">
                  {card.value.toLocaleString()}
                </p>
                <p className="text-sm font-medium text-gray-600">
                  {card.title}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}