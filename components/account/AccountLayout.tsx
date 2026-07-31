'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  User, 
  Package, 
  Heart, 
  Settings, 
  LogOut,
  ChevronRight
} from 'lucide-react'
import { useUser } from '@/hooks/useUser'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface AccountLayoutProps {
  children: ReactNode
  title: string
  description?: string
}

const menuItems = [
  {
    name: 'Mi Perfil',
    href: '/account',
    icon: User,
    description: 'Información personal'
  },
  {
    name: 'Mis Pedidos',
    href: '/account/orders',
    icon: Package,
    description: 'Historial de compras'
  },
  {
    name: 'Favoritos',
    href: '/account/favorites',
    icon: Heart,
    description: 'Productos guardados'
  }
]

export default function AccountLayout({ children, title, description }: AccountLayoutProps) {
  const pathname = usePathname()
  const { user } = useUser()
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header decorativo */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 h-32"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="-mt-16 pb-8">
          {/* Tarjeta de bienvenida */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                {user?.email?.[0]?.toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
                {description && (
                  <p className="text-gray-600 mt-1">{description}</p>
                )}
              </div>
            </div>
          </div>

          {/* Grid de navegación móvil (horizontal) */}
          <div className="lg:hidden grid grid-cols-3 gap-2 mb-6">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center p-3 rounded-lg transition-colors ${
                    isActive 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5 mb-1" />
                  <span className="text-xs font-medium">{item.name}</span>
                </Link>
              )
            })}
          </div>

          {/* Layout desktop: sidebar + contenido */}
          <div className="flex gap-8">
            {/* Sidebar desktop */}
            <div className="hidden lg:block w-64 flex-shrink-0">
              <div className="bg-white rounded-xl shadow-sm overflow-hidden sticky top-24">
                <div className="p-4 border-b border-gray-100">
                  <p className="text-sm font-medium text-gray-900">Menú de cuenta</p>
                </div>
                <nav className="p-2">
                  {menuItems.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors mb-1 ${
                          isActive 
                            ? 'bg-blue-600 text-white' 
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className={`text-xs ${isActive ? 'text-blue-100' : 'text-gray-500'}`}>
                            {item.description}
                          </p>
                        </div>
                        {!isActive && <ChevronRight className="w-4 h-4 text-gray-400" />}
                      </Link>
                    )
                  })}

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors mt-4"
                  >
                    <LogOut className="w-5 h-5" />
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium">Cerrar sesión</p>
                      <p className="text-xs text-gray-500">Salir de la cuenta</p>
                    </div>
                  </button>
                </nav>
              </div>
            </div>

            {/* Contenido principal */}
            <div className="flex-1">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}