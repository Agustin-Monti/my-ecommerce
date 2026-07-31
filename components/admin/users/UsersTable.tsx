'use client'

import { Shield, UserMinus, Trash2, Eye, X, Mail, Phone, MapPin, Calendar, User, Building2, Hash } from 'lucide-react'
import UserStatusBadge from './UserStatusBadge'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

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

interface UsersTableProps {
  users: User[]
  onUserUpdated: () => void
}

export default function UsersTable({ users, onUserUpdated }: UsersTableProps) {
  const router = useRouter()
  const supabase = createClient()
  const [loadingUserId, setLoadingUserId] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const toggleAdminRole = async (userId: string, currentIsAdmin: boolean) => {
    setLoadingUserId(userId)
    const { error } = await supabase
      .from('profiles')
      .update({ is_admin: !currentIsAdmin })
      .eq('id', userId)

    if (!error) {
      onUserUpdated()
      router.refresh()
    }
    setLoadingUserId(null)
  }

  const deleteUser = async (userId: string) => {
    if (!confirm('¿Estás seguro de eliminar este usuario? Esta acción no se puede deshacer.')) return
    
    setLoadingUserId(userId)
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userId)

    if (!error) {
      onUserUpdated()
      router.refresh()
    } else {
      alert('Error al eliminar el usuario')
    }
    setLoadingUserId(null)
  }

  if (users.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
        <div className="text-6xl mb-4">👥</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No hay usuarios
        </h3>
        <p className="text-gray-500">
          No se encontraron usuarios con los filtros seleccionados.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usuario
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contacto
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Registro
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rol
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                        {user.full_name?.[0]?.toUpperCase() || user.email[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">
                          {user.full_name || 'Sin nombre'}
                        </p>
                        <p className="text-xs text-gray-400 truncate max-w-[150px]">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    {user.phone ? (
                      <div className="flex items-center gap-1.5 text-sm text-gray-500">
                        <span className="text-xs">{user.phone}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      {formatDate(user.created_at)}
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <UserStatusBadge isAdmin={user.is_admin} />
                  </td>

                  {/* Acciones - Botones visibles */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedUser(user)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all flex items-center gap-1.5 border border-blue-200"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Ver detalles
                      </button>
                      
                      <button
                        onClick={() => toggleAdminRole(user.id, user.is_admin)}
                        disabled={loadingUserId === user.id}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                          user.is_admin
                            ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            : 'bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200'
                        } disabled:opacity-50`}
                      >
                        <Shield className="w-3.5 h-3.5" />
                        {user.is_admin ? 'Quitar admin' : 'Hacer admin'}
                      </button>
                      
                      <button
                        onClick={() => deleteUser(user.id)}
                        disabled={loadingUserId === user.id}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-all flex items-center gap-1.5 border border-red-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de detalles del usuario */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                  {selectedUser.full_name?.[0]?.toUpperCase() || selectedUser.email[0]?.toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedUser.full_name || 'Sin nombre'}</h2>
                  <p className="text-sm text-gray-500">{selectedUser.email}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contenido del modal */}
            <div className="p-6 space-y-6">
              {/* Información personal */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-500" />
                  Información personal
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 rounded-xl p-4">
                  <div>
                    <p className="text-xs text-gray-500">Nombre completo</p>
                    <p className="text-sm font-medium text-gray-900">{selectedUser.full_name || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Teléfono</p>
                    <p className="text-sm font-medium text-gray-900">{selectedUser.phone || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="text-sm font-medium text-gray-900 break-all">{selectedUser.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Rol</p>
                    <div className="mt-1">
                      <UserStatusBadge isAdmin={selectedUser.is_admin} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Dirección */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-500" />
                  Dirección
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 rounded-xl p-4">
                  <div className="md:col-span-2">
                    <p className="text-xs text-gray-500">Dirección</p>
                    <p className="text-sm font-medium text-gray-900">{selectedUser.address || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Ciudad</p>
                    <p className="text-sm font-medium text-gray-900">{selectedUser.city || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Provincia</p>
                    <p className="text-sm font-medium text-gray-900">{selectedUser.provincia || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Código Postal</p>
                    <p className="text-sm font-medium text-gray-900">{selectedUser.postal_code || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">País</p>
                    <p className="text-sm font-medium text-gray-900">{selectedUser.country || '—'}</p>
                  </div>
                </div>
              </div>

              {/* Fechas */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-500" />
                  Fechas
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 rounded-xl p-4">
                  <div>
                    <p className="text-xs text-gray-500">Fecha de registro</p>
                    <p className="text-sm font-medium text-gray-900">{formatDate(selectedUser.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Última actualización</p>
                    <p className="text-sm font-medium text-gray-900">{formatDate(selectedUser.updated_at)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">ID de usuario</p>
                    <p className="text-sm font-mono text-gray-500">{selectedUser.id}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer con acciones rápidas */}
            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors text-sm font-medium"
              >
                Cerrar
              </button>
              <button
                onClick={() => {
                  setSelectedUser(null)
                  toggleAdminRole(selectedUser.id, selectedUser.is_admin)
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                  selectedUser.is_admin
                    ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    : 'bg-purple-600 text-white hover:bg-purple-700'
                }`}
              >
                <Shield className="w-4 h-4" />
                {selectedUser.is_admin ? 'Quitar administrador' : 'Hacer administrador'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}