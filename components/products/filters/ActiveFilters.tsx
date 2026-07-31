'use client'

import { X } from 'lucide-react'
import { FilterState } from '@/types/filters'

interface ActiveFiltersProps {
  filters: FilterState
  categories: string[]
  onClearFilter: (key: keyof FilterState) => void
  onClearAll: () => void
}

export default function ActiveFilters({ 
  filters, 
  categories,
  onClearFilter, 
  onClearAll 
}: ActiveFiltersProps) {
  const activeFilters: { key: keyof FilterState; label: string }[] = []

  if (filters.category) {
    activeFilters.push({ key: 'category', label: `Categoría: ${filters.category}` })
  }

  if (filters.minPrice !== null || filters.maxPrice !== null) {
    const min = filters.minPrice ? `$${filters.minPrice.toLocaleString()}` : '$0'
    const max = filters.maxPrice ? `$${filters.maxPrice.toLocaleString()}` : '∞'
    activeFilters.push({ key: 'minPrice', label: `Precio: ${min} - ${max}` })
  }

  if (filters.inStock) {
    activeFilters.push({ key: 'inStock', label: 'Solo en stock' })
  }

  if (activeFilters.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      {activeFilters.map((filter) => (
        <button
          key={filter.key}
          onClick={() => onClearFilter(filter.key)}
          className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-xs hover:bg-gray-200 transition-colors"
        >
          {filter.label}
          <X className="w-3 h-3" />
        </button>
      ))}
      
      <button
        onClick={onClearAll}
        className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
      >
        Limpiar todo
      </button>
    </div>
  )
}