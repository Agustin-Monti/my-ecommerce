'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { 
  ArrowLeft, 
  Package, 
  Truck, 
  CheckCircle, 
  Clock,
  AlertCircle,
  CreditCard,
  MapPin,
  Mail,
  Phone,
  FileText,
  Loader2
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'
import AccountLayout from '@/components/account/AccountLayout'

interface OrderDetail {
  id: string
  order_number: number
  status: string
  total_amount: number
  created_at: string
  payment_method: string
  payment_status: string
  shipping_address: string
  shipping_city: string
  shipping_country: string
  shipping_postal_code: string
  order_items: {
    id: string
    product_id: string
    product_name: string
    product_price: number
    quantity: number
    subtotal: number
    products: {
      images: {
        image_url: string
        is_primary: boolean
      }[]
    }
  }[]
}

const statusConfig: Record<string, { label: string, icon: any, color: string, bgColor: string }> = {
  pending: {
    label: 'Pendiente',
    icon: Clock,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100'
  },
  processing: {
    label: 'Procesando',
    icon: Package,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100'
  },
  paid: {
    label: 'Pagado',
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-100'
  },
  shipped: {
    label: 'Enviado',
    icon: Truck,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100'
  },
  delivered: {
    label: 'Entregado',
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-100'
  },
  cancelled: {
    label: 'Cancelado',
    icon: AlertCircle,
    color: 'text-red-600',
    bgColor: 'bg-red-100'
  }
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const { user, loading: userLoading } = useUser()
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const loadOrder = async () => {
      const { id } = await params
      
      if (!userLoading && !user) {
        router.push('/login')
        return
      }

      try {
        const { data, error } = await supabase
          .from('orders')
          .select(`
            *,
            order_items (
              id,
              product_id,
              product_name,
              product_price,
              quantity,
              subtotal,
              products (
                images:product_images (
                  image_url,
                  is_primary
                )
              )
            )
          `)
          .eq('id', id)
          .eq('user_id', user?.id)
          .single()

        if (error) throw error
        setOrder(data)
      } catch (error) {
        console.error('Error loading order:', error)
        router.push('/account/orders')
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      loadOrder()
    }
  }, [user, userLoading, params])

  const formatPrice = (price: number) => {
    return price.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading || userLoading) {
    return (
      <AccountLayout title="Detalle del Pedido" description="Cargando...">
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      </AccountLayout>
    )
  }

  if (!order) {
    return (
      <AccountLayout title="Detalle del Pedido" description="Pedido no encontrado">
        <div className="text-center py-12">
          <p className="text-gray-500">El pedido que buscas no existe</p>
          <Link
            href="/account/orders"
            className="inline-block mt-4 text-blue-600 hover:text-blue-700"
          >
            Volver a mis pedidos
          </Link>
        </div>
      </AccountLayout>
    )
  }

  const StatusIcon = statusConfig[order.status]?.icon || Clock

  return (
    <AccountLayout 
      title={`Pedido #${order.order_number}`}
      description={`Realizado el ${formatDate(order.created_at)}`}
    >
      <div className="space-y-6">
        {/* Header con navegación */}
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a mis pedidos
        </Link>

        {/* Estado del pedido */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-full ${statusConfig[order.status]?.bgColor || 'bg-gray-100'}`}>
              <StatusIcon className={`w-6 h-6 ${statusConfig[order.status]?.color || 'text-gray-600'}`} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Estado: {statusConfig[order.status]?.label || order.status}
              </h2>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Productos */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Productos</h3>
              <div className="space-y-4">
                {order.order_items.map((item) => {
                  const primaryImage = item.products?.images?.find(img => img.is_primary)?.image_url
                  
                  return (
                    <div key={item.id} className="flex gap-4 pb-4 border-b border-gray-100 last:border-0">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        {primaryImage ? (
                          <Image
                            src={primaryImage}
                            alt={item.product_name}
                            width={64}
                            height={64}
                            className="object-cover w-full h-full"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{item.product_name}</h4>
                        <p className="text-sm text-gray-500 mt-1">
                          Cantidad: {item.quantity} x ${formatPrice(item.product_price)}
                        </p>
                        <p className="text-sm font-bold text-gray-900 mt-2">
                          Subtotal: ${formatPrice(item.subtotal)}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Información adicional */}
          <div className="lg:col-span-1 space-y-6">
            {/* Resumen */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumen</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium text-gray-900">
                    ${formatPrice(order.total_amount)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Envío</span>
                  <span className="text-green-600 font-medium">Gratis</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                  <span className="text-gray-900">Total</span>
                  <span className="text-blue-600">${formatPrice(order.total_amount)}</span>
                </div>
              </div>
            </div>

            {/* Método de pago */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-600" />
                Método de pago
              </h3>
              <p className="text-sm text-gray-600 capitalize">
                {order.payment_method === 'transferencia' ? 'Transferencia bancaria' : order.payment_method}
              </p>
              {order.payment_method === 'transferencia' && order.payment_status === 'pending' && (
                <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-xs text-gray-600">
                    Estamos esperando la acreditación del pago. Te avisaremos por email cuando se confirme.
                  </p>
                </div>
              )}
            </div>

            {/* Dirección de envío */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-600" />
                Dirección de envío
              </h3>
              <p className="text-sm text-gray-600">
                {order.shipping_address}<br />
                {order.shipping_city}, {order.shipping_postal_code}<br />
                {order.shipping_country}
              </p>
            </div>
          </div>
        </div>
      </div>
    </AccountLayout>
  )
}