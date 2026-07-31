'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

interface PriceRangeFilterProps {
  minPrice: number | null
  maxPrice: number | null
  onPriceChange: (min: number | null, max: number | null) => void
}

export default function PriceRangeFilter({ 
  minPrice, 
  maxPrice, 
  onPriceChange 
}: PriceRangeFilterProps) {
  const [isOpen, setIsOpen] = useState(true)
  const [localMin, setLocalMin] = useState(minPrice?.toString() || '')
  const [localMax, setLocalMax] = useState(maxPrice?.toString() || '')

  const handleApply = () => {
    const min = localMin ? parseFloat(localMin) : null
    const max = localMax ? parseFloat(localMax) : null
    onPriceChange(min, max)
  }

  const handleClear = () => {
    setLocalMin('')
    setLocalMax('')
    onPriceChange(null, null)
  }

  return (
    <div className="border-b border-gray-200 py-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full text-left font-semibold text-gray-900 hover:text-gray-600"
      >
        <span>Rango de Precio</span>
        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      
      {isOpen && (
        <div className="mt-3 space-y-3">
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Mínimo</label>
              <input
                type="number"
                value={localMin}
                onChange={(e) => setLocalMin(e.target.value)}
                placeholder="$0"
                className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
                step="100"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Máximo</label>
              <input
                type="number"
                value={localMax}
                onChange={(e) => setLocalMax(e.target.value)}
                placeholder="$9999+"
                className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
                step="100"
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={handleApply}
              className="flex-1 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Aplicar
            </button>
            <button
              onClick={handleClear}
              className="flex-1 bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
            >
              Limpiar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}