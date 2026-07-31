'use client'

import { Truck, Shield, CreditCard, RotateCcw, Clock, Gift } from 'lucide-react'

const benefits = [
  {
    id: 1,
    icon: Truck,
    title: 'Envío gratis',
    description: 'En compras superiores a $50.000',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100'
  },
  {
    id: 2,
    icon: Shield,
    title: 'Pago seguro',
    description: 'Tus datos protegidos',
    color: 'text-green-600',
    bgColor: 'bg-green-100'
  },
  {
    id: 3,
    icon: CreditCard,
    title: '12 cuotas sin interés',
    description: 'Con todas las tarjetas',
    color: 'text-purple-600',
    bgColor: 'bg-purple-100'
  },
  {
    id: 4,
    icon: RotateCcw,
    title: 'Devolución gratis',
    description: '30 días para cambiar',
    color: 'text-orange-600',
    bgColor: 'bg-orange-100'
  },
  {
    id: 5,
    icon: Clock,
    title: 'Atención rápida',
    description: 'Respuesta en 24 hs',
    color: 'text-red-600',
    bgColor: 'bg-red-100'
  },
  {
    id: 6,
    icon: Gift,
    title: 'Sorpresas',
    description: 'Regalos en cada compra',
    color: 'text-pink-600',
    bgColor: 'bg-pink-100'
  }
]

export default function Benefits() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {benefits.map((benefit) => {
        const Icon = benefit.icon
        
        return (
          <div
            key={benefit.id}
            className="flex flex-col items-center text-center p-4 rounded-xl hover:shadow-md transition-shadow"
          >
            <div className={`${benefit.bgColor} p-3 rounded-full mb-3`}>
              <Icon className={`w-6 h-6 ${benefit.color}`} />
            </div>
            <h3 className="font-semibold text-sm text-gray-900 mb-1">
              {benefit.title}
            </h3>
            <p className="text-xs text-gray-500">
              {benefit.description}
            </p>
          </div>
        )
      })}
    </div>
  )
}