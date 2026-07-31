'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Tag, ArrowRight } from 'lucide-react'

interface CategoryOffer {
  id: string
  name: string
  slug: string
  offerCount: number
  maxDiscount: number
  image_url?: string
}

export default function CategoryOffers() {
  const [categories, setCategories] = useState<CategoryOffer[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCategoryOffers()
  }, [])

  const loadCategoryOffers = async () => {
    const supabase = createClient()
    
    try {
      // Primero, obtener todas las categorías
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('id, name, slug, image_url')
        .eq('is_active', true)

      if (categoriesError) throw categoriesError

      // Luego, obtener productos con descuento
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('discount, category_id')
        .gt('discount', 0)
        .eq('is_active', true)

      if (productsError) throw productsError

      // Procesar los datos
      const categoryMap = new Map<string, CategoryOffer>()

      // Inicializar todas las categorías (incluso sin ofertas)
      categoriesData?.forEach(cat => {
        categoryMap.set(cat.id, {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          offerCount: 0,
          maxDiscount: 0,
          image_url: cat.image_url
        })
      })

      // Agregar conteo de ofertas
      productsData?.forEach(product => {
        const category = categoryMap.get(product.category_id)
        if (category) {
          category.offerCount++
          category.maxDiscount = Math.max(category.maxDiscount, product.discount || 0)
        }
      })

      // Filtrar solo categorías con ofertas
      const categoriesWithOffers = Array.from(categoryMap.values())
        .filter(cat => cat.offerCount > 0)
        .sort((a, b) => b.offerCount - a.offerCount) // Ordenar por cantidad de ofertas

      setCategories(categoriesWithOffers)

    } catch (error) {
      console.error('Error loading category offers:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Ofertas por categoría
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-gray-200 rounded-xl h-32 animate-pulse"></div>
          ))}
        </div>
      </div>
    )
  }

  if (categories.length === 0) return null

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Ofertas por categoría
      </h2>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/products?category=${category.name}`}
            className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 to-gray-800 p-6 hover:shadow-xl transition-all duration-300"
          >
            {/* Fondo decorativo */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0" style={{
                backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                backgroundSize: '20px 20px'
              }} />
            </div>

            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <Tag className="w-6 h-6 text-yellow-400" />
                <span className="bg-yellow-400 text-gray-900 text-xs font-bold px-2 py-1 rounded-full">
                  -{category.maxDiscount}% OFF
                </span>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2">
                {category.name}
              </h3>
              
              <p className="text-sm text-gray-300 mb-4">
                {category.offerCount} {category.offerCount === 1 ? 'producto' : 'productos'} en oferta
              </p>
              
              <div className="flex items-center text-yellow-400 text-sm font-medium group-hover:gap-2 transition-all">
                Ver ofertas
                <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}