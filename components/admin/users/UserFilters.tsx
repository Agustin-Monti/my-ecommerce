'use client'

import { Search, Filter, X } from 'lucide-react'
import { useState } from 'react'

interface Filters {
  search?: string
  role?: string
  status?: string
}

interface UserFiltersProps {
  onFilterChange: (filters: Filters) => void
}

export default function UserFilters({ onFilterChange }: UserFiltersProps) {
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('todos')
  const [status, setStatus] = useState('todos')
  const [showFilters, setShowFilters] = useState(false)

  const handleApplyFilters = () => {
    const filters: Filters = {}
    if (search.trim()) filters.search = search
    if (role !== 'todos') filters.role = role
    if (status !== 'todos') filters.status = status
    onFilterChange(filters)
  }

  const handleClearFilters = () => {
    setSearch('')
    setRole('todos')
    setStatus('todos')
    onFilterChange({})
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6 shadow-sm">
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-700"
          />
        </div>
        
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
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

      {showFilters && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className='text-gray-700'>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rol
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="todos">Todos</option>
                <option value="admin">Administradores</option>
                <option value="user">Clientes</option>
              </select>
            </div>
            <div className='text-gray-700'>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="todos">Todos</option>
                <option value="active">Activos</option>
                <option value="inactive">Inactivos</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button
              onClick={handleClearFilters}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
              Limpiar filtros
            </button>
          </div>
        </div>
      )}
    </div>
  )
}