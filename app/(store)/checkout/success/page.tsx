'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, Package, Mail, Phone, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('order_id')
  const [orderNumber, setOrderNumber] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const loadOrder = async () => {
      if (!orderId) {
        setLoading(false)
        setError(true)
        return
      }

      try {
        const { data, error } = await supabase
          .from('orders')
          .select('order_number')
          .eq('id', orderId)
          .single()

        if (error) throw error

        if (data) {
          setOrderNumber(data.order_number.toString())
        }
      } catch (error) {
        console.error('Error loading order:', error)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    loadOrder()
  }, [orderId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Cargando información de tu pedido...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !orderNumber) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <div className="inline-flex p-4 bg-red-100 rounded-full mb-6">
              <Package className="w-16 h-16 text-red-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              Error al cargar el pedido
            </h1>
            <p className="text-gray-600 mb-6">
              No pudimos encontrar la información de tu pedido. Por favor, contactanos.
            </p>
            <Link
              href="/"
              className="inline-block bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <div className="inline-flex p-4 bg-green-100 rounded-full mb-6">
            <CheckCircle className="w-16 h-16 text-green-600" />
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            ¡Pago exitoso!
          </h1>
          
          <p className="text-lg text-gray-600 mb-4">
            Tu pedido <span className="font-mono font-bold text-blue-600">#{orderNumber}</span> fue confirmado.
          </p>

          <p className="text-gray-600 mb-6">
            Te enviaremos un email con los detalles de la compra y el seguimiento del pedido.
          </p>

          <div className="space-y-3">
            <Link
              href="/account/orders"
              className="inline-block w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Ver mis pedidos
            </Link>
            
            <Link
              href="/products"
              className="inline-block w-full border border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Seguir comprando
            </Link>
          </div>

          <div className="flex items-center justify-center gap-4 mt-6 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Mail className="w-3 h-3" />
              hola@mateshop.com
            </span>
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3" />
              0800-123-4567
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}