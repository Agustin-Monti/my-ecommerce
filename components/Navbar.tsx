'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useCartStore } from '@/store/cart'
import { 
  ShoppingCart, 
  User, 
  LogOut, 
  Search, 
  Menu, 
  X,
  Heart,
  Package,
  Home,
  ChevronDown,
  Phone,
  Truck,
  HelpCircle,
  Mail
} from 'lucide-react'
import { useUser } from '@/hooks/useUser'
import { createClient } from '@/lib/supabase/client'
import { useRouter, usePathname } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import CartDrawer from './cart/CartDrawer'
import SearchBar from '@/components/search/SearchBar'
import SearchModal from '@/components/search/SearchModal'

// Mapa de iconos por categoría (podés personalizarlos)
const categoryIcons: Record<string, string> = {
  'Termos': '🧉',
  'Mates': '🫖',
  'Materas': '🎒',
  'Accesorios': '🔧',
  'Bombillas': '🥄',
  'Kits': '🎁',
  // Agregá más según tus categorías
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [categories, setCategories] = useState<any[]>([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  
  const totalItems = useCartStore((state) => state.totalItems())
  const { user, profile } = useUser()
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()
  
  const searchRef = useRef<HTMLDivElement>(null)
  const categoriesRef = useRef<HTMLDivElement>(null)
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false)

  // Detectar montaje en cliente
  useEffect(() => {
    setMounted(true)
  }, [])

  // Cargar categorías desde Supabase
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('id, name, slug, display_order')
          .eq('is_active', true)
          .order('display_order', { ascending: true })

        if (error) throw error
        setCategories(data || [])
      } catch (error) {
        console.error('Error loading categories:', error)
      } finally {
        setLoadingCategories(false)
      }
    }

    loadCategories()
  }, [])

  // Detectar scroll para cambiar estilo
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Cerrar menús al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false)
      }
      if (categoriesRef.current && !categoriesRef.current.contains(event.target as Node)) {
        setIsCategoriesOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Bloquear scroll cuando el menú móvil está abierto
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isMenuOpen])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
    setIsMenuOpen(false)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`)
      setIsSearchOpen(false)
      setSearchQuery('')
      setIsMenuOpen(false)
    }
  }

  const isActive = (path: string) => {
    if (path === '/') return pathname === path
    return pathname.startsWith(path)
  }

  return (
    <>
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-white shadow-md'
      }`}>
        <div className="container mx-auto px-4">
          {/* Barra principal */}
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo y menú móvil */}
            <div className="flex items-center gap-2">
              {/* Botón menú móvil */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Menú"
              >
                {isMenuOpen ? <X className="w-5 h-5 text-gray-600" /> : <Menu className="w-5 h-5 text-gray-600" />}
              </button>

              {/* Logo */}
              <Link href="/" className="flex items-center gap-1">
                <span className="text-lg sm:text-xl lg:text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                  MateShop
                </span>
              </Link>
            </div>

            {/* Barra de búsqueda - Desktop */}
            <div className="hidden lg:flex flex-1 max-w-xl mx-8">
              <SearchBar />
            </div>

            {/* Acciones derecha - MÓVIL */}
            <div className="flex items-center gap-1">
              {/* Búsqueda móvil */}
              <button
                onClick={() => setIsSearchModalOpen(true)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Buscar"
              >
                <Search className="w-5 h-5 text-gray-600" />
              </button>

              {/* Carrito - SIEMPRE VISIBLE */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Carrito"
              >
                <ShoppingCart className="w-5 h-5 text-gray-600" />
                {mounted && totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* Login/User - SOLO EN DESKTOP */}
              {user ? (
                <div className="hidden lg:block relative">
                  <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                      {profile?.full_name?.[0] || user.email?.[0]?.toUpperCase()}
                    </div>
                    <span className="hidden lg:inline text-sm font-medium max-w-[150px] truncate text-gray-700">
                      {profile?.full_name || user.email}
                    </span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${isMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl py-2 z-50 border border-gray-100">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900">{profile?.full_name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      </div>
                      
                      <Link
                        href="/account"
                        className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <User className="w-4 h-4" />
                        <span>Mi Cuenta</span>
                      </Link>
                      
                      <Link
                        href="/account/orders"
                        className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Package className="w-4 h-4" />
                        <span>Mis Pedidos</span>
                      </Link>
                      
                      <Link
                        href="/favorites"
                        className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Heart className="w-4 h-4" />
                        <span>Favoritos</span>
                      </Link>
                      
                      <hr className="my-2" />
                      
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors w-full text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Cerrar Sesión</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className="hidden lg:flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors ml-2"
                >
                  <User className="w-4 h-4" />
                  <span>Iniciar Sesión</span>
                </Link>
              )}
            </div>
          </div>

          {/* Barra de navegación secundaria - SOLO DESKTOP */}
          <div className="hidden lg:flex items-center justify-between py-2 border-t border-gray-100">
            {/* Categorías */}
            <div className="relative" ref={categoriesRef}>
              <button
                onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
              >
                <Menu className="w-4 h-4" />
                <span>Categorías</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${isCategoriesOpen ? 'rotate-180' : ''}`} />
              </button>

              {isCategoriesOpen && !loadingCategories && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-lg shadow-xl py-2 z-50 border border-gray-100">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/products?category=${category.name}`}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600 transition-colors"
                      onClick={() => setIsCategoriesOpen(false)}
                    >
                      <span className="text-lg">{categoryIcons[category.name] || '📦'}</span>
                      <span>{category.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Links de navegación */}
            <div className="flex items-center gap-1">
              <Link
                href="/"
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  isActive('/') 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                }`}
              >
                <Home className="w-4 h-4 inline-block mr-1" />
                Inicio
              </Link>
              
              <Link
                href="/products"
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  isActive('/products') 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                }`}
              >
                Productos
              </Link>
              
              <Link
                href="/offers"
                className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors"
              >
                Ofertas
              </Link>
              
              <Link
                href="/contact"
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  isActive('/contact') 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                }`}
              >
                Contacto
              </Link>
            </div>

            {/* Información extra */}
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Envío gratis +$50.000
              </span>
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3 text-red-500" />
                0800-123-4567
              </span>
            </div>
          </div>

          {/* Búsqueda móvil expandida */}
          {isSearchOpen && (
            <div className="lg:hidden py-3 border-t border-gray-100" ref={searchRef}>
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Buscar productos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 pl-10 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    autoFocus
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-blue-600 font-medium text-sm"
                  >
                    Buscar
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </nav>

      {/* Menú móvil mejorado */}
      {isMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-16 bg-white z-40 overflow-y-auto">
          {/* Header del menú móvil */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-xl font-bold">
                  {profile?.full_name?.[0] || user.email?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="font-medium">{profile?.full_name || 'Usuario'}</p>
                  <p className="text-xs text-blue-100">{user.email}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium mb-1">¡Bienvenido!</p>
                  <p className="text-xs text-blue-100">Iniciá sesión para mejores beneficios</p>
                </div>
                <Link
                  href="/login"
                  className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium text-sm"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Ingresar
                </Link>
              </div>
            )}
          </div>

          {/* Opciones del menú */}
          <div className="p-4 space-y-4">
            {/* Sección principal */}
            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">
                Navegación
              </p>
              <Link
                href="/"
                className="flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                <Home className="w-5 h-5" />
                <span>Inicio</span>
              </Link>
              
              <Link
                href="/products"
                className="flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                <Package className="w-5 h-5" />
                <span>Todos los productos</span>
              </Link>
              
              <Link
                href="/offers"
                className="flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="text-lg">🔥</span>
                <span>Ofertas</span>
              </Link>
              
              <Link
                href="/contact"
                className="flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="text-lg">✨</span>
                <span>Contacto</span>
              </Link>
            </div>

            {/* Categorías desde Supabase */}
            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">
                Categorías
              </p>
              {loadingCategories ? (
                <div className="grid grid-cols-2 gap-2">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-14 bg-gray-100 rounded-lg animate-pulse"></div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/products?category=${category.name}`}
                      className="flex items-center gap-2 p-3 text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-100"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="text-lg">{categoryIcons[category.name] || '📦'}</span>
                      <span className="text-sm font-medium">{category.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Mi cuenta (solo si está logueado) */}
            {user && (
              <div className="space-y-1">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">
                  Mi cuenta
                </p>
                <Link
                  href="/account"
                  className="flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <User className="w-5 h-5" />
                  <span>Mi Perfil</span>
                </Link>
                
                <Link
                  href="/account/orders"
                  className="flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Package className="w-5 h-5" />
                  <span>Mis Pedidos</span>
                </Link>
                
                <Link
                  href="/favorites"
                  className="flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Heart className="w-5 h-5" />
                  <span>Favoritos</span>
                </Link>
              </div>
            )}

            {/* Ayuda y contacto */}
            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">
                Ayuda
              </p>
              <Link
                href="/faq"
                className="flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                <HelpCircle className="w-5 h-5" />
                <span>Preguntas frecuentes</span>
              </Link>
              
              <Link
                href="/contact"
                className="flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                <Mail className="w-5 h-5" />
                <span>Contacto</span>
              </Link>
              
              <a
                href="tel:08001234567"
                className="flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg"
              >
                <Phone className="w-5 h-5" />
                <span>0800-123-4567</span>
              </a>
            </div>

            {/* Información de envío */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Truck className="w-5 h-5 text-green-600" />
                <span>Envío gratis en compras +$50.000</span>
              </div>
            </div>

            {/* Botón de cerrar sesión (solo logueado) */}
            {user && (
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 p-3 text-red-600 hover:bg-red-50 rounded-lg border border-red-200 mt-4"
              >
                <LogOut className="w-5 h-5" />
                <span>Cerrar Sesión</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Search Modal */}
      <SearchModal isOpen={isSearchModalOpen} onClose={() => setIsSearchModalOpen(false)} />
    </>
  )
}