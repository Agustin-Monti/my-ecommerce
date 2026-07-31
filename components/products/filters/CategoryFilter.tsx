'use client'

import { useState, useEffect } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

interface CategoryFilterProps {
  selectedCategory: string | null
  onCategoryChange: (category: string | null) => void
  categories: string[]
}

export default function CategoryFilter({ 
  selectedCategory, 
  onCategoryChange,
  categories 
}: CategoryFilterProps) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <div className="border-b border-gray-200 py-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full text-left font-semibold text-gray-900 hover:text-gray-600"
      >
        <span>Categorías</span>
        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      
      {isOpen && (
        <div className="mt-3 space-y-2">
          <button
            onClick={() => onCategoryChange(null)}
            className={`block w-full text-left px-2 py-1.5 rounded text-sm transition-colors ${
              selectedCategory === null 
                ? 'bg-blue-50 text-blue-600 font-medium' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Todas las categorías
          </button>
          
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => onCategoryChange(category)}
              className={`block w-full text-left px-2 py-1.5 rounded text-sm transition-colors ${
                selectedCategory === category 
                  ? 'bg-blue-50 text-blue-600 font-medium' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}