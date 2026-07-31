'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  Package, 
  ShoppingBag, 
  Users, 
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react'
import Link from 'next/link'

interface DashboardStats {
  totalProducts: number
  totalOrders: number
  totalUsers: number
  totalRevenue: number
  recentOrders: any[]
  lowStock: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0,
    recentOrders: [],
    lowStock: 0
  })
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      // Productos totales
      const { count: productCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })

      // Usuarios totales
      const { count: userCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })

      // Productos con stock bajo (< 10)
      const { count: lowStockCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .lt('stock_quantity', 10)
        .gt('stock_quantity', 0)

      // Pedidos (cuando tengas la tabla)
      // Por ahora datos mock
      const mockOrders = [
        { id: '1', customer: 'Juan Pérez', total: 89990, status: 'completado', date: '2024-03-07' },
        { id: '2', customer: 'María García', total: 45990, status: 'procesando', date: '2024-03-07' },
        { id: '3', customer: 'Carlos López', total: 135980, status: 'pendiente', date: '2024-03-06' },
        { id: '4', customer: 'Ana Martínez', total: 67990, status: 'completado', date: '2024-03-06' },
        { id: '5', customer: 'Roberto Sánchez', total: 12990, status: 'enviado', date: '2024-03-05' },
      ]

      setStats({
        totalProducts: productCount || 0,
        totalOrders: 125, // Mock
        totalUsers: userCount || 0,
        totalRevenue: 1256789, // Mock
        recentOrders: mockOrders,
        lowStock: lowStockCount || 0
      })
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    return price.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'completado': return 'bg-green-100 text-green-700 border-green-200'
      case 'procesando': return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'enviado': return 'bg-purple-100 text-purple-700 border-purple-200'
      case 'pendiente': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">
          {new Date().toLocaleDateString('es-AR', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
              {stats.lowStock} bajo stock
            </span>
          </div>
          <p className="text-sm text-gray-500 mb-1">Productos totales</p>
          <p className="text-3xl font-bold text-gray-900">{stats.totalProducts}</p>
          <Link href="/dashboard/products" className="text-sm text-blue-600 hover:text-blue-700 mt-2 inline-block">
            Ver todos →
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="bg-green-100 p-3 rounded-lg mb-4">
            <ShoppingBag className="w-6 h-6 text-green-600" />
          </div>
          <p className="text-sm text-gray-500 mb-1">Pedidos totales</p>
          <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
          <Link href="/dashboard/orders" className="text-sm text-blue-600 hover:text-blue-700 mt-2 inline-block">
            Ver pedidos →
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="bg-purple-100 p-3 rounded-lg mb-4">
            <Users className="w-6 h-6 text-purple-600" />
          </div>
          <p className="text-sm text-gray-500 mb-1">Usuarios registrados</p>
          <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
          <Link href="/dashboard/users" className="text-sm text-blue-600 hover:text-blue-700 mt-2 inline-block">
            Ver usuarios →
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="bg-yellow-100 p-3 rounded-lg mb-4">
            <DollarSign className="w-6 h-6 text-yellow-600" />
          </div>
          <p className="text-sm text-gray-500 mb-1">Ventas totales</p>
          <p className="text-3xl font-bold text-gray-900">${formatPrice(stats.totalRevenue)}</p>
          <p className="text-xs text-green-600 mt-2">+12% vs mes anterior</p>
        </div>
      </div>

      {/* Gráficos y tablas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Últimos pedidos */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Últimos pedidos</h2>
            <Link href="/dashboard/orders" className="text-sm text-blue-600 hover:text-blue-700">
              Ver todos
            </Link>
          </div>
          
          <div className="space-y-3">
            {stats.recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{order.customer}</p>
                    <p className="text-xs text-gray-500">Orden #{order.id}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">${formatPrice(order.total)}</p>
                  <span className={`text-xs px-2 py-1 rounded-full border ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Acciones rápidas y alerts */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Acciones rápidas</h2>
          
          <div className="space-y-3">
            <Link
              href="/dashboard/products/new"
              className="flex items-center gap-3 p-3 hover:bg-blue-50 rounded-lg transition-colors group"
            >
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200">
                <Package className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Nuevo producto</p>
                <p className="text-xs text-gray-500">Agregar producto al catálogo</p>
              </div>
            </Link>

            <Link
              href="/dashboard/categories"
              className="flex items-center gap-3 p-3 hover:bg-purple-50 rounded-lg transition-colors group"
            >
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200">
                <Package className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Gestionar categorías</p>
                <p className="text-xs text-gray-500">Organizar productos</p>
              </div>
            </Link>

            <Link
              href="/dashboard/offers"
              className="flex items-center gap-3 p-3 hover:bg-orange-50 rounded-lg transition-colors group"
            >
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center group-hover:bg-orange-200">
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Crear oferta</p>
                <p className="text-xs text-gray-500">Productos con descuento</p>
              </div>
            </Link>

            {stats.lowStock > 0 && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-700 mb-2">
                  <XCircle className="w-4 h-4" />
                  <span className="font-medium">Stock bajo</span>
                </div>
                <p className="text-sm text-red-600 mb-2">
                  {stats.lowStock} productos tienen stock bajo
                </p>
                <Link
                  href="/dashboard/products?filter=low-stock"
                  className="text-sm text-red-700 hover:text-red-800 font-medium"
                >
                  Revisar stock →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}