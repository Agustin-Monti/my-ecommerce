'use client'

import { useState, useEffect } from 'react'
import AccountLayout from '@/components/account/AccountLayout'
import { Package, Search, Filter, Loader2, ChevronRight, Calendar, CreditCard, Truck, Clock  } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'
import { useRouter } from 'next/navigation'
import DeleteOrderButton from '@/components/account/DeleteOrderButton'

// Definir tipo para los pedidos
interface Order {
  id: string
  order_number: number
  status: string
  total_amount: number
  created_at: string
  payment_method: string
  payment_status: string
  order_items: {
    id: string
    product_name: string
    quantity: number
    product_price: number
  }[]
}

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  pending: { 
    label: 'Pendiente', 
    color: 'text-yellow-700', 
    bg: 'bg-yellow-50 border-yellow-200',
    icon: Clock
  },
  processing: { 
    label: 'Procesando', 
    color: 'text-blue-700', 
    bg: 'bg-blue-50 border-blue-200',
    icon: Package
  },
  paid: { 
    label: 'Pagado', 
    color: 'text-green-700', 
    bg: 'bg-green-50 border-green-200',
    icon: CreditCard
  },
  shipped: { 
    label: 'Enviado', 
    color: 'text-purple-700', 
    bg: 'bg-purple-50 border-purple-200',
    icon: Truck
  },
  delivered: { 
    label: 'Entregado', 
    color: 'text-emerald-700', 
    bg: 'bg-emerald-50 border-emerald-200',
    icon: Package
  },
  cancelled: { 
    label: 'Cancelado', 
    color: 'text-red-700', 
    bg: 'bg-red-50 border-red-200',
    icon: Package
  }
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('todos')
  
  const { user, loading: userLoading } = useUser()
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/login?redirectTo=/account/orders')
      return
    }

    if (user) {
      loadOrders()
    }
  }, [user, userLoading])

  const loadOrders = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          order_number,
          status,
          total_amount,
          created_at,
          payment_method,
          payment_status,
          order_items (
            id,
            product_name,
            quantity,
            product_price
          )
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setOrders(data || [])
    } catch (error) {
      console.error('Error loading orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOrderDeleted = () => {
    loadOrders()
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = searchTerm === '' || 
      order.order_number.toString().includes(searchTerm) ||
      order.order_items.some(item => 
        item.product_name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    
    const matchesStatus = selectedStatus === 'todos' || order.status === selectedStatus
    
    return matchesSearch && matchesStatus
  })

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
      year: 'numeric'
    })
  }

  if (userLoading || loading) {
    return (
      <AccountLayout title="Mis Pedidos" description="Cargando tus pedidos...">
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      </AccountLayout>
    )
  }

  return (
    <AccountLayout 
      title="Mis Pedidos" 
      description="Historial de compras y estado de envíos"
    >
      <div className="bg-white rounded-xl shadow-sm p-6">
        {/* Filtros y búsqueda */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por número de pedido o producto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
            />
          </div>
          <div className="sm:w-48">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
            >
              <option value="todos">Todos los estados</option>
              <option value="pending">Pendiente</option>
              <option value="processing">Procesando</option>
              <option value="paid">Pagado</option>
              <option value="shipped">Enviado</option>
              <option value="delivered">Entregado</option>
              <option value="cancelled">Cancelado</option>
            </select>
          </div>
        </div>

        {/* Lista de pedidos - Desktop (layout actual) */}
        <div className="hidden md:block space-y-4">
          {filteredOrders.length === 0 ? (
            <EmptyState searchTerm={searchTerm} selectedStatus={selectedStatus} onClear={() => {
              setSearchTerm('')
              setSelectedStatus('todos')
            }} />
          ) : (
            filteredOrders.map((order) => (
              <DesktopOrderCard 
                key={order.id} 
                order={order} 
                formatPrice={formatPrice}
                formatDate={formatDate}
                onDeleted={handleOrderDeleted}
              />
            ))
          )}
        </div>

        {/* Lista de pedidos - Móvil (diseño completamente diferente) */}
        <div className="md:hidden space-y-4">
          {filteredOrders.length === 0 ? (
            <EmptyState searchTerm={searchTerm} selectedStatus={selectedStatus} onClear={() => {
              setSearchTerm('')
              setSelectedStatus('todos')
            }} />
          ) : (
            filteredOrders.map((order) => (
              <MobileOrderCard 
                key={order.id} 
                order={order} 
                formatPrice={formatPrice}
                formatDate={formatDate}
                onDeleted={handleOrderDeleted}
              />
            ))
          )}
        </div>
      </div>
    </AccountLayout>
  )
}

// Componente para Desktop (mantiene el diseño original)
function DesktopOrderCard({ order, formatPrice, formatDate, onDeleted }: any) {
  const status = statusConfig[order.status] || statusConfig.pending
  
  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <span className="font-medium text-gray-900">#{order.order_number}</span>
            <span className={`text-xs px-2 py-1 rounded-full border ${status.bg} ${status.color}`}>
              {status.label}
            </span>
            {order.payment_method === 'transferencia' && order.payment_status === 'pending' && (
              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full border border-yellow-200">
                Pendiente de pago
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600 mb-1">
            {order.order_items.length} {order.order_items.length === 1 ? 'producto' : 'productos'}
          </p>
          <p className="text-xs text-gray-500">{formatDate(order.created_at)}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-lg font-bold text-gray-900">${formatPrice(order.total_amount)}</p>
          </div>
          <Link
            href={`/account/orders/${order.id}`}
            className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-sm font-medium"
          >
            Ver detalle
          </Link>
          <DeleteOrderButton
            orderId={order.id}
            orderNumber={order.order_number}
            status={order.status}
            createdAt={order.created_at}
            onDeleted={onDeleted}
          />
        </div>
      </div>
    </div>
  )
}

// Componente para Móvil (diseño moderno tipo tarjeta)
function MobileOrderCard({ order, formatPrice, formatDate, onDeleted }: any) {
  const status = statusConfig[order.status] || statusConfig.pending
  const StatusIcon = status.icon

  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {/* Header de la tarjeta */}
      <div className="p-4 border-b border-gray-100 bg-gray-50/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-900">#{order.order_number}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${status.bg} ${status.color} border`}>
              {status.label}
            </span>
          </div>
          <DeleteOrderButton
            orderId={order.id}
            orderNumber={order.order_number}
            status={order.status}
            createdAt={order.created_at}
            onDeleted={onDeleted}
          />
        </div>
      </div>

      {/* Cuerpo de la tarjeta */}
      <div className="p-4 space-y-3">
        {/* Fecha */}
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Calendar className="w-3.5 h-3.5" />
          <span>{formatDate(order.created_at)}</span>
        </div>

        {/* Productos resumidos */}
        <div className="space-y-1">
          <p className="text-sm font-medium text-gray-700">Productos:</p>
          <div className="space-y-1">
            {order.order_items.slice(0, 2).map((item: any, idx: number) => (
              <p key={idx} className="text-xs text-gray-600">
                • {item.product_name} <span className="text-gray-400">x{item.quantity}</span>
              </p>
            ))}
            {order.order_items.length > 2 && (
              <p className="text-xs text-blue-600">
                +{order.order_items.length - 2} producto(s) más
              </p>
            )}
          </div>
        </div>

        {/* Total */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div>
            <p className="text-xs text-gray-500">Total</p>
            <p className="text-lg font-bold text-gray-900">${formatPrice(order.total_amount)}</p>
          </div>
          <div className="flex items-center gap-2">
            {order.payment_method === 'transferencia' && order.payment_status === 'pending' && (
              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">
                Pendiente pago
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer con botón de acción */}
      <div className="p-4 pt-0">
        <Link
          href={`/account/orders/${order.id}`}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-50 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-100 transition-colors"
        >
          Ver detalles del pedido
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}

// Componente de estado vacío
function EmptyState({ searchTerm, selectedStatus, onClear }: any) {
  const hasFilters = searchTerm || selectedStatus !== 'todos'
  
  return (
    <div className="text-center py-12">
      <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        No tenés pedidos aún
      </h3>
      <p className="text-gray-500 mb-6">
        {hasFilters 
          ? 'No se encontraron pedidos con esos filtros'
          : 'Cuando realices tu primera compra, aparecerá aquí.'}
      </p>
      {hasFilters ? (
        <button
          onClick={onClear}
          className="text-blue-600 hover:text-blue-700 font-medium"
        >
          Limpiar filtros
        </button>
      ) : (
        <Link
          href="/products"
          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Ver productos
        </Link>
      )}
    </div>
  )
}