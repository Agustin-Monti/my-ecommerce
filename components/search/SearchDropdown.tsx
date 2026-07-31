'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Search } from 'lucide-react'

interface SearchResult {
  id: string
  name: string
  price: number
  images: { image_url: string; is_primary: boolean }[]
}

interface SearchDropdownProps {
  results: SearchResult[]
  loading: boolean
  query: string
  onClose: () => void
  onSeeAll: () => void
}

export default function SearchDropdown({ results, loading, query, onClose, onSeeAll }: SearchDropdownProps) {
  const formatPrice = (price: number) => {
    return price.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  if (loading) {
    return (
      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
        <div className="p-4 text-center text-gray-500">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      </div>
    )
  }

  if (results.length === 0 && query.length >= 2) {
    return (
      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
        <div className="p-4 text-center text-gray-500">
          No se encontraron productos para "{query}"
        </div>
      </div>
    )
  }

  if (results.length === 0) return null

  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
      <div className="max-h-80 overflow-y-auto">
        {results.map((product) => {
          const primaryImage = product.images?.find(img => img.is_primary) || product.images?.[0]
          return (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              onClick={onClose}
              className="flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
            >
              <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                {primaryImage?.image_url ? (
                  <Image
                    src={primaryImage.image_url}
                    alt={product.name}
                    width={40}
                    height={40}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Search className="w-4 h-4" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 line-clamp-1">{product.name}</p>
                <p className="text-xs text-gray-500">${formatPrice(product.price)}</p>
              </div>
            </Link>
          )
        })}
      </div>
      <div className="p-3 bg-gray-50 border-t border-gray-100">
        <button
          onClick={onSeeAll}
          className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          Ver todos los resultados para "{query}" →
        </button>
      </div>
    </div>
  )
}