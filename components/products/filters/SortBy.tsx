'use client'

import { FilterState } from '@/types/filters'
import { ChevronDown, Sparkles, TrendingUp, DollarSign } from 'lucide-react'

interface SortByProps {
  sortBy: FilterState['sortBy']
  onSortChange: (sort: FilterState['sortBy']) => void
}

const sortOptions = [
  { value: 'newest', label: 'Más nuevos', icon: Sparkles },
  { value: 'price-asc', label: 'Menor precio', icon: DollarSign },
  { value: 'price-desc', label: 'Mayor precio', icon: DollarSign },
  { value: 'name-asc', label: 'A - Z', icon: null },
]

export default function SortBy({ sortBy, onSortChange }: SortByProps) {
  const currentOption = sortOptions.find(opt => opt.value === sortBy) || sortOptions[0]

  return (
    <div className="relative">
      <select
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value as FilterState['sortBy'])}
        className="appearance-none w-full sm:w-56 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            Ordenar: {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
    </div>
  )
}