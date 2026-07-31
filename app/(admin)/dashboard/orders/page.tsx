'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import OrderStats from '@/components/admin/orders/OrderStats'
import OrderFilters from '@/components/admin/orders/OrderFilters'
import OrdersTable from '@/components/admin/orders/OrdersTable'
import { RefreshCw } from 'lucide-react'
import { Order } from '@/types' // 👈 IMPORTAMOS EL TIPO

interface OrderStats {
  total: number
  pending: number
  processing: number
  paid: number
  shipped: number
  delivered: number
  cancelled: number
  revenue: number
}

interface Filters {
  search?: string
  status?: string
  paymentStatus?: string
  dateFrom?: string
  dateTo?: string
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<OrderStats>({
    total: 0,
    pending: 0,
    processing: 0,
    paid: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
    revenue: 0
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filters, setFilters] = useState<Filters>({})
  
  const supabase = createClient()
  const itemsPerPage = 15

  useEffect(() => {
    loadOrders()
    loadStats()
  }, [currentPage, filters])

  const loadOrders = async () => {
    setLoading(true)
    
    let query = supabase
      .from('orders')
      .select(`
        *,
        profiles (
          full_name,
          email
        )
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage - 1)

    if (filters.search) {
      query = query.or(`order_number.ilike.%${filters.search}%,profiles.full_name.ilike.%${filters.search}%,profiles.email.ilike.%${filters.search}%`)
    }
    if (filters.status) {
      query = query.eq('status', filters.status)
    }
    if (filters.paymentStatus) {
      query = query.eq('payment_status', filters.paymentStatus)
    }
    if (filters.dateFrom) {
      query = query.gte('created_at', filters.dateFrom)
    }
    if (filters.dateTo) {
      query = query.lte('created_at', filters.dateTo)
    }

    const { data, error, count } = await query

    if (!error && data) {
      setOrders(data as Order[])
      setTotalPages(Math.ceil((count || 0) / itemsPerPage))
    }
    setLoading(false)
  }

  const loadStats = async () => {
    const { data } = await supabase
      .from('orders')
      .select('status, payment_status, total_amount')

    if (data) {
      const newStats: OrderStats = {
        total: data.length,
        pending: data.filter(o => o.status === 'pending').length,
        processing: data.filter(o => o.status === 'processing').length,
        paid: data.filter(o => o.status === 'paid').length,
        shipped: data.filter(o => o.status === 'shipped').length,
        delivered: data.filter(o => o.status === 'delivered').length,
        cancelled: data.filter(o => o.status === 'cancelled').length,
        revenue: data.reduce((acc, o) => acc + Number(o.total_amount), 0)
      }
      setStats(newStats)
    }
  }

  const handleFilterChange = (newFilters: Filters) => {
    setFilters(newFilters)
    setCurrentPage(1)
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
        <button
          onClick={() => {
            loadOrders()
            loadStats()
          }}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Actualizar
        </button>
      </div>

      <OrderStats stats={stats} />
      <OrderFilters onFilterChange={handleFilterChange} />

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <OrdersTable
          orders={orders}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  )
}