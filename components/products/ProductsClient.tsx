'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import ProductsFilters from '../products/filters/ProductsFilters'
import ActiveFilters from '../products/filters/ActiveFilters'
import SortBy from '../products/filters/SortBy'
import ProductCard from './ProductCard'
import { FilterState } from '@/types/filters'
import { Product } from '@/types'
import { useSearchParams } from 'next/navigation'
import { Filter, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface ProductsClientProps {
  categories: string[]
  categoriesWithIds?: Array<{ id: string; name: string; slug: string }>
}

const ITEMS_PER_PAGE = 6

export default function ProductsClient({ categories, categoriesWithIds }: ProductsClientProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const searchParams = useSearchParams()
  
  const [filters, setFilters] = useState<FilterState>(() => {
    const categoryFromUrl = searchParams.get('category')
    return {
      category: categoryFromUrl || null,
      minPrice: null,
      maxPrice: null,
      inStock: false,
      sortBy: 'newest'
    }
  })

  const [tempFilters, setTempFilters] = useState<FilterState>(filters)

  const supabase = createClient()

  useEffect(() => {
    const categoryFromUrl = searchParams.get('category')
    if (categoryFromUrl !== filters.category) {
      setFilters(prev => ({
        ...prev,
        category: categoryFromUrl
      }))
    }
  }, [searchParams])

  useEffect(() => {
    loadProducts()
  }, [filters])

  const getFilteredProductsCount = () => {
    let filtered = [...products]
    
    if (tempFilters.category) {
      const categoryObj = categoriesWithIds?.find(c => c.name === tempFilters.category)
      if (categoryObj) {
        filtered = filtered.filter(p => p.category_id === categoryObj.id)
      }
    }
    
    if (tempFilters.minPrice !== null) {
      filtered = filtered.filter(p => Number(p.price) >= tempFilters.minPrice!)
    }
    
    if (tempFilters.maxPrice !== null) {
      filtered = filtered.filter(p => Number(p.price) <= tempFilters.maxPrice!)
    }
    
    if (tempFilters.inStock) {
      filtered = filtered.filter(p => p.stock_quantity > 0)
    }
    
    return filtered.length
  }

  const loadProducts = async () => {
    setLoading(true)
    
    let query = supabase
      .from('products')
      .select(`
        *,
        categories:category_id (
          id,
          name,
          slug
        ),
        images:product_images (
          id,
          image_url,
          is_primary,
          display_order
        )
      `)
      .eq('is_active', true)

    if (filters.category) {
      const categoryObj = categoriesWithIds?.find(c => c.name === filters.category)
      if (categoryObj) {
        query = query.eq('category_id', categoryObj.id)
      } else {
        query = query.eq('categories.name', filters.category)
      }
    }

    if (filters.minPrice !== null) {
      query = query.gte('price', filters.minPrice)
    }

    if (filters.maxPrice !== null) {
      query = query.lte('price', filters.maxPrice)
    }

    if (filters.inStock) {
      query = query.gt('stock_quantity', 0)
    }

    switch (filters.sortBy) {
      case 'price-asc':
        query = query.order('price', { ascending: true })
        break
      case 'price-desc':
        query = query.order('price', { ascending: false })
        break
      case 'name-asc':
        query = query.order('name', { ascending: true })
        break
      case 'name-desc':
        query = query.order('name', { ascending: false })
        break
      case 'newest':
      default:
        query = query.order('created_at', { ascending: false })
    }

    const { data, error } = await query

    if (!error && data) {
      setProducts(data)
    }
    setLoading(false)
  }

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters)
    setCurrentPage(1)
  }

  const handleClearFilter = (key: keyof FilterState) => {
    setFilters(prev => ({
      ...prev,
      [key]: key === 'category' ? null : 
              key === 'minPrice' ? null :
              key === 'maxPrice' ? null :
              key === 'inStock' ? false : prev[key]
    }))
    setCurrentPage(1)
  }

  const handleClearAll = () => {
    setFilters({
      category: null,
      minPrice: null,
      maxPrice: null,
      inStock: false,
      sortBy: 'newest'
    })
    setCurrentPage(1)
  }

  const openMobileFilters = () => {
    setTempFilters(filters)
    setShowMobileFilters(true)
  }

  const applyMobileFilters = () => {
    setFilters(tempFilters)
    setCurrentPage(1)
    setShowMobileFilters(false)
  }

  const totalPages = Math.ceil(products.length / ITEMS_PER_PAGE)
  const paginatedProducts = products.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hasActiveFilters = filters.category !== null || 
                           filters.minPrice !== null || 
                           filters.maxPrice !== null || 
                           filters.inStock

  const activeFiltersCount = (filters.category ? 1 : 0) + 
                             (filters.minPrice !== null || filters.maxPrice !== null ? 1 : 0) + 
                             (filters.inStock ? 1 : 0)

  const filteredProductsCount = getFilteredProductsCount()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-4 pb-16">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-4 pb-16">
      <div className="container mx-auto px-4">
        
        {/* LAYOUT CON ESPACIADOR VISIBLE */}
        <div className="flex flex-col lg:flex-row">
          
          {/* FILTROS */}
          <div className="hidden lg:block lg:w-80 flex-shrink-0">
            <div className="sticky top-24">
              <ProductsFilters 
                categories={categories}
                onFilterChange={handleFilterChange}
                initialFilters={filters}
              />
            </div>
          </div>

          {/* ESPACIADOR - Esto fuerza la separación */}
          <div className="hidden lg:block w-20"></div>

          {/* PRODUCTOS */}
          <div className="flex-1">
            
            {/* Barra de herramientas */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  onClick={openMobileFilters}
                  className="lg:hidden flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-700 text-sm font-medium transition-colors"
                >
                  <Filter className="w-4 h-4" />
                  Filtros
                  {hasActiveFilters && (
                    <span className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <ActiveFilters
                    filters={filters}
                    categories={categories}
                    onClearFilter={handleClearFilter}
                    onClearAll={handleClearAll}
                  />
                </div>

                <div className="w-full sm:w-56">
                  <SortBy 
                    sortBy={filters.sortBy}
                    onSortChange={(sort) => {
                      setFilters(prev => ({ ...prev, sortBy: sort }))
                      setCurrentPage(1)
                    }}
                  />
                </div>
              </div>
            </div>

            {products.length > 0 && (
              <p className="text-sm text-gray-500 mb-4">
                <span className="font-medium text-gray-900">{products.length}</span> productos encontrados
              </p>
            )}

            {products.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                <div className="text-5xl mb-4">🔍</div>
                <p className="text-gray-500 mb-2">No se encontraron productos</p>
                <button
                  onClick={handleClearAll}
                  className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
                >
                  Limpiar filtros
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                  {paginatedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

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
      </div>

      {/* MODAL DE FILTROS MÓVIL */}
      <AnimatePresence>
        {showMobileFilters && (
          <div className="fixed inset-0 z-50 flex items-end justify-center lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileFilters(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full bg-white rounded-t-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white">
                <h3 className="text-base font-semibold text-gray-900">Filtros</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setTempFilters({
                        category: null,
                        minPrice: null,
                        maxPrice: null,
                        inStock: false,
                        sortBy: 'newest'
                      })
                    }}
                    className="text-xs text-gray-500 hover:text-gray-700"
                  >
                    Limpiar todo
                  </button>
                  <button
                    onClick={() => setShowMobileFilters(false)}
                    className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100"
                  >
                    <X className="w-3.5 h-3.5 text-gray-600" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <ProductsFilters 
                  categories={categories}
                  onFilterChange={setTempFilters}
                  initialFilters={tempFilters}
                />
              </div>

              <div className="p-4 pt-3 border-t border-gray-100 bg-white shadow-lg">
                <button
                  onClick={applyMobileFilters}
                  className="w-full py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-all shadow-md flex items-center justify-center gap-2 text-sm"
                >
                  Ver {filteredProductsCount} productos
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}