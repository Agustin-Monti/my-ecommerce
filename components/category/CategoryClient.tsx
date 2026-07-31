'use client'

import { useState, useEffect } from 'react'
import ProductCard from '@/components/products/ProductCard'
import { Product } from '@/types'
import { 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  X,
  Sliders,
  Check,
  Package,
  RotateCcw,
  Sparkles,
  TrendingUp,
  ChevronDown
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface CategoryClientProps {
  initialProducts: Product[]
  categoryName: string
  categoryId: string
}

type SortOption = 'newest' | 'popular' | 'price-asc' | 'price-desc'

const sortOptions = [
  { value: 'newest', label: 'Novedades', icon: Sparkles },
  { value: 'popular', label: 'Más vendidos', icon: TrendingUp },
  { value: 'price-asc', label: 'Menor precio', icon: null },
  { value: 'price-desc', label: 'Mayor precio', icon: null },
]

const priceRanges = [
  { label: 'Todos los precios', min: 0, max: 1000000 },
  { label: 'Hasta $25.000', min: 0, max: 25000 },
  { label: '$25.000 - $50.000', min: 25000, max: 50000 },
  { label: '$50.000 - $100.000', min: 50000, max: 100000 },
  { label: 'Más de $100.000', min: 100000, max: 1000000 },
]

export default function CategoryClient({ initialProducts }: CategoryClientProps) {
  const [products] = useState<Product[]>(initialProducts)
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [selectedPriceRange, setSelectedPriceRange] = useState(priceRanges[0])
  const [inStockOnly, setInStockOnly] = useState(false)
  const [tempInStockOnly, setTempInStockOnly] = useState(false)
  const [tempPriceRange, setTempPriceRange] = useState(selectedPriceRange)
  const [isFilterExpanded, setIsFilterExpanded] = useState(false)

  const [itemsPerPage, setItemsPerPage] = useState(12)

  useEffect(() => {
    const updateItemsPerPage = () => {
      const width = window.innerWidth
      if (width < 640) setItemsPerPage(4)
      else if (width < 1024) setItemsPerPage(8)
      else setItemsPerPage(12)
    }
    updateItemsPerPage()
    window.addEventListener('resize', updateItemsPerPage)
    return () => window.removeEventListener('resize', updateItemsPerPage)
  }, [])

  const filterProducts = (productsToFilter: Product[]) => {
    let filtered = [...productsToFilter]
    filtered = filtered.filter(p => 
      Number(p.price) >= selectedPriceRange.min && 
      Number(p.price) <= selectedPriceRange.max
    )
    if (inStockOnly) filtered = filtered.filter(p => p.stock_quantity > 0)
    return filtered
  }

  const sortProducts = (productsToSort: Product[]) => {
    const sorted = [...productsToSort]
    switch (sortBy) {
      case 'newest':
        return sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      case 'price-asc':
        return sorted.sort((a, b) => Number(a.price) - Number(b.price))
      case 'price-desc':
        return sorted.sort((a, b) => Number(b.price) - Number(a.price))
      case 'popular':
      default:
        return sorted
    }
  }

  const filteredAndSorted = sortProducts(filterProducts(products))
  const totalPages = Math.ceil(filteredAndSorted.length / itemsPerPage)
  const paginatedProducts = filteredAndSorted.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const applyFilters = () => {
    setSelectedPriceRange(tempPriceRange)
    setInStockOnly(tempInStockOnly)
    setShowMobileFilters(false)
    setCurrentPage(1)
  }

  const resetFilters = () => {
    setTempPriceRange(priceRanges[0])
    setTempInStockOnly(false)
    setSelectedPriceRange(priceRanges[0])
    setInStockOnly(false)
    setCurrentPage(1)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hasActiveFilters = selectedPriceRange.min > 0 || selectedPriceRange.max < 1000000 || inStockOnly

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* FILTROS - DESKTOP (SIDEBAR IZQUIERDA) */}
      <aside className="hidden lg:block lg:w-64 flex-shrink-0">
        <div className="sticky top-24 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-gray-500" />
                <h3 className="font-medium text-gray-900 text-sm">Filtros</h3>
              </div>
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="text-xs text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Limpiar
                </button>
              )}
            </div>
          </div>

          <div className="p-4 space-y-5">
            {/* Precio */}
            <div>
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">💰 Precio</h4>
              <div className="space-y-1">
                {priceRanges.map((range) => (
                  <button
                    key={range.label}
                    onClick={() => setSelectedPriceRange(range)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                      selectedPriceRange.label === range.label
                        ? 'bg-blue-50 text-blue-700 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Stock */}
            <div className="pt-2 border-t border-gray-100">
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">📦 Disponibilidad</h4>
              <button
                onClick={() => setInStockOnly(!inStockOnly)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all ${
                  inStockOnly ? 'bg-green-50' : 'hover:bg-gray-50'
                }`}
              >
                <span className={`text-sm ${inStockOnly ? 'text-green-700 font-medium' : 'text-gray-600'}`}>
                  Solo en stock
                </span>
                {inStockOnly && <Check className="w-4 h-4 text-green-600" />}
              </button>
            </div>

            {/* Filtros activos tags */}
            {hasActiveFilters && (
              <div className="pt-2 border-t border-gray-100">
                <div className="flex flex-wrap gap-1.5">
                  {(selectedPriceRange.min > 0 || selectedPriceRange.max < 1000000) && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                      {selectedPriceRange.label}
                      <button onClick={() => setSelectedPriceRange(priceRanges[0])} className="ml-0.5 text-gray-400 hover:text-gray-600">
                        ×
                      </button>
                    </span>
                  )}
                  {inStockOnly && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                      En stock
                      <button onClick={() => setInStockOnly(false)} className="ml-0.5 text-gray-400 hover:text-gray-600">
                        ×
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-1">
        {/* Barra superior con ordenamiento y botón filtros móvil */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <p className="text-sm text-gray-500">
              <span className="font-medium text-gray-900">{filteredAndSorted.length}</span> productos
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption)
                setCurrentPage(1)
              }}
              className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
            >
              {sortOptions.map(opt => (
                <option key={opt.value} value={opt.value}>
                  Ordenar: {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* FILTROS MÓVIL - ACORDEÓN (alternativa más compacta que el modal) */}
        <div className="lg:hidden mb-6">
          <button
            onClick={() => setIsFilterExpanded(!isFilterExpanded)}
            className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-200 rounded-xl shadow-sm"
          >
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filtros avanzados</span>
              {hasActiveFilters && (
                <span className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {(selectedPriceRange.min > 0 || selectedPriceRange.max < 1000000 ? 1 : 0) + (inStockOnly ? 1 : 0)}
                </span>
              )}
            </div>
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isFilterExpanded ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isFilterExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden mt-2"
              >
                <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-5 shadow-sm">
                  {/* Precio */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">💰 Precio</h4>
                    <div className="space-y-1">
                      {priceRanges.map((range) => (
                        <button
                          key={range.label}
                          onClick={() => setSelectedPriceRange(range)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                            selectedPriceRange.label === range.label
                              ? 'bg-blue-50 text-blue-700 font-medium'
                              : 'text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {range.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Stock */}
                  <div className="pt-2 border-t border-gray-100">
                    <h4 className="text-sm font-medium text-gray-900 mb-3">📦 Disponibilidad</h4>
                    <button
                      onClick={() => setInStockOnly(!inStockOnly)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all ${
                        inStockOnly ? 'bg-green-50' : 'hover:bg-gray-50'
                      }`}
                    >
                      <span className={`text-sm ${inStockOnly ? 'text-green-700 font-medium' : 'text-gray-600'}`}>
                        Solo en stock
                      </span>
                      {inStockOnly && <Check className="w-4 h-4 text-green-600" />}
                    </button>
                  </div>

                  {/* Botón reset si hay filtros activos */}
                  {hasActiveFilters && (
                    <button
                      onClick={resetFilters}
                      className="w-full mt-2 py-2 text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-1 border-t border-gray-100 pt-3"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Limpiar filtros
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        

        {/* GRID DE PRODUCTOS - 4 COLUMNAS EN DESKTOP */}
        {paginatedProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay productos</h3>
            <p className="text-gray-500 mb-6">Probá con otros filtros</p>
            <button
              onClick={resetFilters}
              className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Ver todos los productos
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
              {paginatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* PAGINACIÓN */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="w-9 h-9 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                <div className="flex gap-1.5">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let pageNum
                    if (totalPages <= 5) pageNum = i + 1
                    else if (currentPage <= 3) pageNum = i + 1
                    else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i
                    else pageNum = currentPage - 2 + i
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-9 h-9 rounded-lg font-medium text-sm transition-all ${
                          currentPage === pageNum
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                </div>
                
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="w-9 h-9 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}