'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import OfferCard from './OfferCard'
import { Tag, Zap, Clock } from 'lucide-react'
import { Product } from '@/types'

export default function OffersGrid() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'weekly' | 'soon'>('all')
  const supabase = createClient()

  useEffect(() => {
    loadOffers()
  }, [])

  const loadOffers = async () => {
    const { data, error } = await supabase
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
          alt_text,
          is_primary,
          display_order
        )
      `)
      .gt('discount', 0) // productos con descuento
      .eq('is_active', true)
      .order('discount', { ascending: false })

    if (!error && data) {
      setProducts(data)
    }
    setLoading(false)
  }

  // Filtrar productos
  const filteredProducts = products.filter(product => {
    if (filter === 'weekly') return product.is_weekly_offer
    if (filter === 'soon') {
      return product.weekly_offer_expires_at && 
             new Date(product.weekly_offer_expires_at) > new Date()
    }
    return true
  })

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
          <div key={i} className="bg-gray-200 rounded-xl h-80 animate-pulse"></div>
        ))}
      </div>
    )
  }

  return (
    <div>
      {/* Filtros */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setFilter('all')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            filter === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Tag className="w-4 h-4" />
          Todas las ofertas ({products.length})
        </button>
        <button
          onClick={() => setFilter('weekly')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            filter === 'weekly'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Zap className="w-4 h-4" />
          Ofertas semanales
        </button>
        <button
          onClick={() => setFilter('soon')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            filter === 'soon'
              ? 'bg-orange-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Clock className="w-4 h-4" />
          Por terminar
        </button>
      </div>

      {/* Grid de ofertas */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl">
          <Tag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No hay ofertas disponibles
          </h3>
          <p className="text-gray-500">
            Volvé pronto para encontrar nuevas promociones
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredProducts.map((product) => (
            <OfferCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}