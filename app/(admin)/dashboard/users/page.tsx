'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import UserStats from '@/components/admin/users/UserStats'
import UserFilters from '@/components/admin/users/UserFilters'
import UsersTable from '@/components/admin/users/UsersTable'
import { RefreshCw } from 'lucide-react'

// Definir el tipo de usuario según tu tabla profiles
interface User {
  id: string
  full_name: string | null
  email: string
  phone: string | null
  address: string | null
  city: string | null
  country: string | null
  postal_code: string | null
  provincia: string | null
  is_admin: boolean
  created_at: string
  updated_at: string
}

// Definir el tipo de filtros
interface Filters {
  search?: string
  role?: string
  status?: string
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    admins: 0,
    inactive: 0
  })
  const [filters, setFilters] = useState<Filters>({})

  const supabase = createClient()

  useEffect(() => {
    loadUsers()
    loadStats()
  }, [filters])

  const loadUsers = async () => {
    setLoading(true)
    
    let query = supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })

    // Aplicar filtros - AHORA CON TIPADO CORRECTO
    if (filters.search) {
      query = query.or(`full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`)
    }
    if (filters.role === 'admin') {
      query = query.eq('is_admin', true)
    }
    if (filters.role === 'user') {
      query = query.eq('is_admin', false)
    }

    const { data, error } = await query

    if (!error && data) {
      setUsers(data as User[])
    }
    setLoading(false)
  }

  const loadStats = async () => {
    const { data } = await supabase.from('profiles').select('is_admin')
    if (data) {
      setStats({
        total: data.length,
        active: data.length, // Todos los usuarios se consideran activos por ahora
        admins: data.filter(u => u.is_admin).length,
        inactive: 0
      })
    }
  }

  const handleFilterChange = (newFilters: Filters) => {
    setFilters(newFilters)
  }

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
          <p className="text-sm text-gray-500 mt-1">Gestioná los usuarios registrados</p>
        </div>
        <button
          onClick={() => {
            loadUsers()
            loadStats()
          }}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Actualizar
        </button>
      </div>

      {/* Estadísticas */}
      <UserStats stats={stats} />

      {/* Filtros */}
      <UserFilters onFilterChange={handleFilterChange} />

      {/* Tabla de usuarios */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <UsersTable users={users} onUserUpdated={loadUsers} />
      )}
    </div>
  )
}