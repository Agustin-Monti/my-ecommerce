'use client'

import { useState } from 'react'
import Image from 'next/image'
import { 
  CreditCard, 
  Building2, 
  QrCode, 
  CheckCircle,
  Shield,
  Clock,
  Smartphone,
  ArrowRight,
  Zap,
  Banknote,
  Wallet
} from 'lucide-react'

interface PaymentMethod {
  id: string
  name: string
  icon: any
  iconType: 'lucide' | 'svg'
  description: string
  badge?: string
  features?: string[]
}

interface PaymentMethodsProps {
  onSelect: (methodId: string) => void
  selectedMethod?: string
}

export default function PaymentMethods({ onSelect, selectedMethod: externalSelectedMethod }: PaymentMethodsProps) {
  const [internalSelectedMethod, setInternalSelectedMethod] = useState<string>('mercadopago')
  
  const selectedMethod = externalSelectedMethod || internalSelectedMethod

  const paymentMethods: PaymentMethod[] = [
    {
      id: 'mercadopago',
      name: 'Mercado Pago',
      icon: '/images/payments/mercadopago.svg',
      iconType: 'svg',
      description: 'Tarjetas de crédito, débito, efectivo o saldo disponible',
      badge: 'Más usado',
      features: [
        'Cuotas sin interés',
        'Pago en efectivo',
        'Aprobación inmediata'
      ]
    },
    {
      id: 'transferencia',
      name: 'Transferencia',
      icon: Building2,
      iconType: 'lucide',
      description: 'Transferí desde cualquier banco. Sin límite de monto.',
      features: [
        'Sin comisiones',
        'Seguridad bancaria',
        'Confirmación 24-48hs'
      ]
    },
    {
      id: 'qr',
      name: 'Código QR',
      icon: QrCode,
      iconType: 'lucide',
      description: 'Escaneá el código QR desde tu app bancaria',
      badge: 'Nuevo',
      features: [
        'Pago inmediato',
        'Sin contacto',
        'Desde cualquier banco'
      ]
    },
  ]

  const handleMethodSelect = (methodId: string) => {
    setInternalSelectedMethod(methodId)
    onSelect(methodId)
  }

  const renderIcon = (method: PaymentMethod, isSelected: boolean) => {
    if (method.iconType === 'svg') {
      return (
        <div className="relative w-10 h-10">
          <Image
            src={method.icon}
            alt={method.name}
            fill
            className="object-contain"
          />
        </div>
      )
    }
    const Icon = method.icon
    return <Icon className={`w-6 h-6 transition-all ${isSelected ? 'text-blue-600' : 'text-gray-500'}`} />
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Título de sección */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Elegí cómo pagar</h2>
        <p className="text-gray-500 mt-1 text-sm">Seleccioná el método que prefieras</p>
      </div>

      {/* Métodos de pago */}
      <div className="space-y-3">
        {paymentMethods.map((method) => {
          const isSelected = selectedMethod === method.id

          return (
            <button
              key={method.id}
              onClick={() => handleMethodSelect(method.id)}
              className={`
                w-full text-left p-4 rounded-xl transition-all duration-200
                flex items-center gap-4
                ${isSelected 
                  ? 'bg-blue-50 border-2 border-blue-500 shadow-md' 
                  : 'bg-white border border-gray-200 hover:border-gray-300 hover:shadow-sm'
                }
              `}
            >
              {/* Radio / Check */}
              <div className="flex-shrink-0">
                <div className={`
                  w-5 h-5 rounded-full border-2 flex items-center justify-center
                  ${isSelected 
                    ? 'border-blue-500 bg-blue-500' 
                    : 'border-gray-300'
                  }
                `}>
                  {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
              </div>

              {/* Ícono */}
              <div className={`
                flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center
                ${isSelected ? 'bg-blue-100' : 'bg-gray-100'}
              `}>
                {renderIcon(method, isSelected)}
              </div>

              {/* Contenido */}
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`font-semibold ${isSelected ? 'text-blue-700' : 'text-gray-900'}`}>
                    {method.name}
                  </span>
                  {method.badge && (
                    <span className={`
                      text-xs px-2 py-0.5 rounded-full font-medium
                      ${method.badge === 'Más usado' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-purple-100 text-purple-700'
                      }
                    `}>
                      {method.badge}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-0.5">{method.description}</p>
              </div>
            </button>
          )
        })}
      </div>

      {/* Detalle del método seleccionado */}
      {selectedMethod && (
        <div className="mt-6 p-5 bg-gray-50 rounded-xl border border-gray-100">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                {selectedMethod === 'mercadopago' && <Zap className="w-5 h-5 text-blue-600" />}
                {selectedMethod === 'transferencia' && <Banknote className="w-5 h-5 text-blue-600" />}
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-1">
                {selectedMethod === 'mercadopago' && 'Pagá con Mercado Pago'}
                {selectedMethod === 'transferencia' && 'Datos para transferencia'}
              </h4>
              <p className="text-sm text-gray-600">
                {selectedMethod === 'mercadopago' && 'Serás redirigido a Mercado Pago para completar el pago de forma segura.'}
                {selectedMethod === 'transferencia' && 'Después de confirmar la compra, recibirás los datos bancarios por email.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Sellos de seguridad */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-gray-400">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4" />
          <span>Compra protegida</span>
        </div>
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4" />
          <span>Visa | Mastercard | Otros</span>
        </div>
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4" />
          <span>3D Secure</span>
        </div>
      </div>
    </div>
  )
}