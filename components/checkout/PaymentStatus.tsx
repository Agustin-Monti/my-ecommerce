'use client'

import { CheckCircle, XCircle, Clock, AlertCircle, Package, Mail, Phone, MapPin } from 'lucide-react'
import Link from 'next/link'

interface PaymentStatusProps {
  status: 'approved' | 'pending' | 'rejected' | 'processing'
  orderId: string
  email?: string
  total?: number
}

export default function PaymentStatus({ status, orderId, email = 'tu@email.com', total = 0 }: PaymentStatusProps) {
  const formatPrice = (price: number) => {
    return price.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const statusConfig = {
    approved: {
      icon: CheckCircle,
      title: '¡Pago aprobado!',
      message: 'Tu compra se realizó con éxito',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      borderColor: 'border-green-200',
      buttonText: 'Ver mis pedidos',
      buttonLink: '/account/orders'
    },
    pending: {
      icon: Clock,
      title: 'Pago pendiente',
      message: 'Estamos esperando la confirmación del pago',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      borderColor: 'border-yellow-200',
      buttonText: 'Volver al inicio',
      buttonLink: '/'
    },
    rejected: {
      icon: XCircle,
      title: 'Pago rechazado',
      message: 'No se pudo procesar el pago. Intentá de nuevo con otro método.',
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      borderColor: 'border-red-200',
      buttonText: 'Intentar de nuevo',
      buttonLink: '/checkout'
    },
    processing: {
      icon: AlertCircle,
      title: 'Procesando pago',
      message: 'Estamos verificando tu pago. Te avisaremos por email.',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      borderColor: 'border-blue-200',
      buttonText: 'Seguir comprando',
      buttonLink: '/products'
    }
  }

  const config = statusConfig[status]
  const Icon = config.icon

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {/* Header con ícono */}
          <div className={`${config.bgColor} p-8 text-center`}>
            <div className={`inline-flex p-4 rounded-full ${config.bgColor} border-4 border-white shadow-lg`}>
              <Icon className={`w-16 h-16 ${config.color}`} />
            </div>
            <h1 className={`text-2xl font-bold mt-4 ${config.color}`}>{config.title}</h1>
            <p className="text-gray-600 mt-1">{config.message}</p>
          </div>

          {/* Detalles del pedido */}
          <div className="p-6 space-y-6">
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Detalles del pedido</h2>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Número de pedido:</span>
                  <span className="font-medium text-gray-900 font-mono">{orderId}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Email de contacto:</span>
                  <span className="font-medium text-gray-900">{email}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total:</span>
                  <span className="font-bold text-gray-900">${formatPrice(total)}</span>
                </div>
              </div>
            </div>

            {/* Próximos pasos según estado */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Próximos pasos:</h3>
              <div className="space-y-3">
                {status === 'approved' && (
                  <>
                    <p className="text-sm text-gray-600 flex items-start gap-2">
                      <Package className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                      <span>Prepararemos tu pedido y te avisaremos cuando esté listo para enviar</span>
                    </p>
                    <p className="text-sm text-gray-600 flex items-start gap-2">
                      <Mail className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      <span>Recibirás un email con los detalles de tu compra y el seguimiento</span>
                    </p>
                  </>
                )}
                {status === 'pending' && (
                  <>
                    <p className="text-sm text-gray-600 flex items-start gap-2">
                      <Clock className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <span>La confirmación del pago puede demorar hasta 24 horas en medios como transferencia o efectivo</span>
                    </p>
                    <p className="text-sm text-gray-600 flex items-start gap-2">
                      <Mail className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      <span>Te enviaremos un email cuando el pago sea confirmado</span>
                    </p>
                  </>
                )}
                {status === 'rejected' && (
                  <>
                    <p className="text-sm text-gray-600 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                      <span>Verificá que los datos de tu tarjeta sean correctos o probá con otro medio de pago</span>
                    </p>
                  </>
                )}
                {status === 'processing' && (
                  <>
                    <p className="text-sm text-gray-600 flex items-start gap-2">
                      <Clock className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      <span>Estamos verificando tu pago. Este proceso puede tomar unos minutos.</span>
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Información de contacto */}
            <div className="bg-gray-50 rounded-lg p-4 text-sm">
              <p className="font-medium text-gray-900 mb-2">¿Tenés dudas?</p>
              <div className="space-y-2 text-gray-600">
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>hola@mateshop.com</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  <span>0800-123-4567</span>
                </p>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Link
                href={config.buttonLink}
                className={`flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-center`}
              >
                {config.buttonText}
              </Link>
              <Link
                href="/products"
                className="flex-1 border border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-50 transition-colors text-center"
              >
                Seguir comprando
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}