'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import FeaturedProductCard from './FeaturedProductCard'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { Product } from '@/types'

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  
  // Configurar carrusel con autoplay y espacio entre slides
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { 
      loop: true,
      align: 'start',
      skipSnaps: false,
      dragFree: false,
      containScroll: 'trimSnaps' // 👈 Mejor manejo del scroll
    },
    [Autoplay({ delay: 4000, stopOnInteraction: false, stopOnMouseEnter: true })]
  )

  const supabase = createClient()

  useEffect(() => {
    loadFeaturedProducts()
  }, [])

  const loadFeaturedProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        categories:category_id (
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
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(10)

    if (!error && data) {
      setProducts(data)
    }
    setLoading(false)
  }

  const scrollPrev = () => emblaApi?.scrollPrev()
  const scrollNext = () => emblaApi?.scrollNext()

  if (loading) {
    return (
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="h-8 w-48 bg-gray-200 rounded animate-pulse mb-8"></div>
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="aspect-square bg-gray-200 rounded-xl animate-pulse"></div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (products.length === 0) return null

  return (
    <section className="py-16 bg-gradient-to-b from-white to-gray-50 ">
      <div className="container mx-auto px-4">
        {/* Encabezado */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-6 h-6 text-yellow-500" />
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                Productos Destacados
              </h2>
            </div>
            <p className="text-gray-600">
              Lo más elegido por nuestros clientes
            </p>
          </div>
          
          {/* Botones de navegación */}
          <div className="flex gap-2">
            <button
              onClick={scrollPrev}
              className="p-2 rounded-full bg-white border border-gray-200 hover:bg-gray-100 transition-colors shadow-sm"
              aria-label="Anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={scrollNext}
              className="p-2 rounded-full bg-white border border-gray-200 hover:bg-gray-100 transition-colors shadow-sm"
              aria-label="Siguiente"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Carrusel - CORREGIDO: más ancho y con espaciado */}
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex" style={{ marginLeft: '-0.75rem' }}> {/* 👈 Margen negativo para compensar */}
            {products.map((product) => (
              <div 
                key={product.id} 
                className="flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_25%] min-w-0 pl-3 mb-1" // 👈 Padding left en cada slide
              >
                <FeaturedProductCard product={product} />
              </div>
            ))}
          </div>
        </div>

        {/* Indicadores de posición */}
        <div className="flex justify-center gap-2 mt-6">
          {products.map((_, index) => (
            <button
              key={index}
              onClick={() => emblaApi?.scrollTo(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === 0 ? 'w-4 bg-blue-600' : 'bg-gray-300 hover:bg-gray-400'
              }`}
              aria-label={`Ir al producto ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}