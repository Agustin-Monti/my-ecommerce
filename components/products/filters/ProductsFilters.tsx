'use client'

import { useEffect } from 'react'
import { FilterState } from '@/types/filters'
import CategoryFilter from './CategoryFilter'
import PriceRangeFilter from './PriceRangeFilter'
import { Sliders, RotateCcw } from 'lucide-react'

interface ProductsFiltersProps {
  onFilterChange: (filters: FilterState) => void
  categories: string[]
  initialFilters?: Partial<FilterState>
}

export default function ProductsFilters({ 
  onFilterChange, 
  categories,
  initialFilters = {}
}: ProductsFiltersProps) {
  const filters = initialFilters as FilterState

  const updateFilter = <K extends keyof FilterState>(
    key: K, 
    value: FilterState[K]
  ) => {
    onFilterChange({ ...filters, [key]: value })
  }

  const hasActiveFilters = filters.category !== null || 
                           filters.minPrice !== null || 
                           filters.maxPrice !== null || 
                           filters.inStock

  const resetFilters = () => {
    onFilterChange({
      category: null,
      minPrice: null,
      maxPrice: null,
      inStock: false,
      sortBy: 'newest'
    })
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-gray-100 bg-gray-50/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-gray-500" />
            <h3 className="font-medium text-gray-900 text-sm">Filtrar por</h3>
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

      {/* Contenido más compacto para móvil */}
      <div className="p-3 space-y-4">
        <CategoryFilter
          selectedCategory={filters.category}
          onCategoryChange={(cat) => updateFilter('category', cat)}
          categories={categories}
        />

        <PriceRangeFilter
          minPrice={filters.minPrice}
          maxPrice={filters.maxPrice}
          onPriceChange={(min, max) => {
            updateFilter('minPrice', min)
            updateFilter('maxPrice', max)
          }}
        />

        {/* Stock */}
        <div>
          <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">📦 Disponibilidad</h4>
          <button
            onClick={() => updateFilter('inStock', !filters.inStock)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all ${
              filters.inStock ? 'bg-green-50' : 'hover:bg-gray-50'
            }`}
          >
            <span className={`text-sm ${filters.inStock ? 'text-green-700 font-medium' : 'text-gray-600'}`}>
              Solo en stock
            </span>
            {filters.inStock && <span className="text-green-600 text-sm">✓</span>}
          </button>
        </div>
      </div>
    </div>
  )
}