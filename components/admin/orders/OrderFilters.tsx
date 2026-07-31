'use client'

import { Search, Filter, Calendar, X, Trash2 } from 'lucide-react'
import { useState } from 'react'

interface Filters {
  search?: string
  status?: string
  paymentStatus?: string
  dateFrom?: string
  dateTo?: string
}

interface OrderFiltersProps {
  onFilterChange: (filters: Filters) => void
}

export default function OrderFilters({ onFilterChange }: OrderFiltersProps) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('todos')
  const [paymentStatus, setPaymentStatus] = useState('todos')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const handleApplyFilters = () => {
    const filters: Filters = {}
    
    if (search.trim()) filters.search = search
    if (status !== 'todos') filters.status = status
    if (paymentStatus !== 'todos') filters.paymentStatus = paymentStatus
    if (dateFrom) filters.dateFrom = dateFrom
    if (dateTo) filters.dateTo = dateTo
    
    onFilterChange(filters)
  }

  const handleClearFilters = () => {
    setSearch('')
    setStatus('todos')
    setPaymentStatus('todos')
    setDateFrom('')
    setDateTo('')
    onFilterChange({})
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
      {/* Búsqueda rápida */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por número de pedido, cliente o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-700"
          />
        </div>
        
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
        >
          <Filter className="w-4 h-4" />
          Filtros avanzados
        </button>

        <button
          onClick={handleApplyFilters}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Aplicar
        </button>
      </div>

      {/* Filtros avanzados */}
      {showFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200 text-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Estado del pedido */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado del pedido
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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

            {/* Estado del pago */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado del pago
              </label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="todos">Todos</option>
                <option value="pending">Pendiente</option>
                <option value="approved">Aprobado</option>
                <option value="rejected">Rechazado</option>
              </select>
            </div>

            {/* Fecha desde - con icono alineado */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Desde
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-700" />
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Fecha hasta - con icono alineado */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hasta
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-700" />
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end mt-4">
            <button
              onClick={handleClearFilters}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Limpiar filtros
            </button>
          </div>
        </div>
      )}
    </div>
  )
}