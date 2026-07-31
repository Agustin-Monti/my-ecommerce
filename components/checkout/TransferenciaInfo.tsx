'use client'

import { useState } from 'react'
import { Building2, Copy, Check, AlertCircle, Clock, Mail, Loader2  } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/store/cart'
import { useUser } from '@/hooks/useUser'


interface TransferenciaInfoProps {
  total: number
  orderId?: string
  checkoutData?: any // Los datos del formulario de envío
  onOrderCreated?: () => void
}

export default function TransferenciaInfo({ total, orderId = 'ORD-123456', checkoutData, onOrderCreated  }: TransferenciaInfoProps) {
  const [copied, setCopied] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const router = useRouter()
  const { items, clearCart } = useCartStore()
  const { user } = useUser()

  const bankData = {
    bank: 'Banco de Entre Ríos',
    accountType: 'Cuenta Corriente',
    accountNumber: '123-456789/0',
    cbu: '1234567890123456789012',
    alias: 'MATESHOP.CUENTA.MP',
    holder: 'MateShop S.R.L.',
    cuit: '30-12345678-9'
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatPrice = (price: number) => {
    return price.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const handleConfirmTransfer = async () => {
    if (!user || !checkoutData) {
      alert('Faltan datos para procesar el pedido')
      return
    }

    setIsCreating(true)

    try {
      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          userData: checkoutData,
          total,
          metodoEnvio: checkoutData.metodoEnvio
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error al crear el pedido')
      }

      // Vaciar carrito local
      clearCart()

      if (onOrderCreated) {
        onOrderCreated()
      }

      // Redirigir a página de éxito con el número de orden generado
      router.push(`/checkout/success?order_id=${data.orderId}`)

    } catch (error) {
      console.error('Error:', error)
      alert('Hubo un error al procesar tu pedido. Por favor, intentá de nuevo.')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
        <div className="flex items-center gap-2 mb-2">
          <Building2 className="w-6 h-6" />
          <h2 className="text-xl font-semibold">Transferencia bancaria</h2>
        </div>
        <p className="text-blue-100 text-sm">
          Realizá la transferencia y te confirmaremos el pago a la brevedad
        </p>
      </div>

      {/* Contenido */}
      <div className="p-6 space-y-6">
        {/* Alerta de tiempo */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
          <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-yellow-700">Tenés 24 horas para realizar el pago</p>
            <p className="text-sm text-yellow-700 mt-1">
              El pedido se cancelará automáticamente si no recibimos el pago en ese plazo.
            </p>
          </div>
        </div>

        {/* Datos bancarios */}
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900">Datos para la transferencia</h3>

          <div className="space-y-3">
            {Object.entries(bankData).map(([key, value]) => (
              <div key={key} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-xs text-gray-500 mb-1">
                    {key === 'bank' ? 'Banco' :
                     key === 'accountType' ? 'Tipo de cuenta' :
                     key === 'accountNumber' ? 'Número de cuenta' :
                     key === 'cbu' ? 'CBU' :
                     key === 'alias' ? 'Alias' :
                     key === 'holder' ? 'Titular' : 'CUIT'}
                  </p>
                  <p className="text-sm font-medium text-gray-900">{value}</p>
                </div>
                {(key === 'cbu' || key === 'alias' || key === 'accountNumber') && (
                  <button
                    onClick={() => copyToClipboard(value)}
                    className="text-blue-600 hover:text-blue-700 p-1"
                    title="Copiar"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Monto a transferir */}
        <div className="border-t border-gray-200 pt-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Monto exacto a transferir:</p>
            <p className="text-3xl font-bold text-blue-600">${formatPrice(total)}</p>
            <p className="text-xs text-gray-500 mt-2">
              Transferí exactamente este monto para que podamos identificar tu pago.
            </p>
          </div>
        </div>

        {/* Instrucciones */}
        <div className="border-t border-gray-200 pt-4">
          <h3 className="font-semibold text-gray-900 mb-3">Pasos a seguir</h3>
          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-blue-600">1</span>
              </div>
              <p className="text-sm text-gray-600">Realizá la transferencia por el monto exacto desde tu home banking</p>
            </div>
            <div className="flex gap-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-blue-600">2</span>
              </div>
              <p className="text-sm text-gray-600">Enviá el comprobante a <span className="font-medium">pagos@mateshop.com</span></p>
            </div>
            <div className="flex gap-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-blue-600">3</span>
              </div>
              <p className="text-sm text-gray-600">Incluí el número de pedido <span className="font-mono font-medium">{orderId}</span> en el asunto</p>
            </div>
            <div className="flex gap-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-blue-600">4</span>
              </div>
              <p className="text-sm text-gray-600">Te confirmaremos el pago por email en un plazo de 24 a 48 horas</p>
            </div>
          </div>
        </div>

        {/* Botón de confirmar */}
        <button
          onClick={handleConfirmTransfer}
          disabled={isCreating}
          className="
            w-full bg-gradient-to-r from-blue-600 to-blue-700
            text-white py-4 rounded-xl font-semibold
            shadow-lg shadow-blue-500/30
            hover:shadow-xl hover:shadow-blue-500/40
            hover:scale-[1.02] active:scale-[0.98]
            transition-all duration-300
            disabled:opacity-50 disabled:cursor-not-allowed
            disabled:hover:scale-100
            flex items-center justify-center gap-2
            mt-4
          "
        >
          {isCreating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Procesando pedido...</span>
            </>
          ) : (
            <>
              <span>Ya transferí, confirmar pedido</span>
              <Check className="w-5 h-5" />
            </>
          )}
        </button>

        <p className="text-xs text-gray-500 text-center mt-4">
          <Mail className="w-3 h-3 inline mr-1" />
          Ante cualquier duda, contactanos a hola@mateshop.com
        </p>
      </div>
    </div>
  )
}