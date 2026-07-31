'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart, Star, Heart } from 'lucide-react'
import { Product } from '@/types'
import { useCartStore } from '@/store/cart'
import { useState } from 'react'

interface FeaturedProductCardProps {
  product: Product
}

export default function FeaturedProductCard({ product }: FeaturedProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const addItem = useCartStore((state) => state.addItem)

  // Obtener imágenes del array images
  const productImages = product.images || []
  const mainImage = productImages.find(img => img.is_primary) || productImages[0]

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    addItem({
      product_id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image_url: mainImage?.image_url
    })
  }

  const formatPrice = (price: number | string) => {
    const numPrice = typeof price === 'string' ? parseFloat(price) : price
    return numPrice.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const hasDiscount = product.original_price != null && product.original_price > product.price
  const discountPercentage = hasDiscount 
    ? Math.round(((product.original_price! - product.price) / product.original_price!) * 100)
    : 0

  // Función para renderizar estrellas basadas en el rating
  const renderStars = () => {
    const rating = product.rating || 0
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 >= 0.5

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        // Estrella completa
        stars.push(
          <Star
            key={i}
            className="w-3 h-3 fill-current text-yellow-400"
          />
        )
      } else if (i === fullStars && hasHalfStar) {
        // Media estrella (usamos un estilo especial)
        stars.push(
          <div key={i} className="relative">
            <Star className="w-3 h-3 text-gray-300" />
            <div className="absolute inset-0 overflow-hidden" style={{ width: '50%' }}>
              <Star className="w-3 h-3 fill-current text-yellow-400" />
            </div>
          </div>
        )
      } else {
        // Estrella vacía
        stars.push(
          <Star
            key={i}
            className="w-3 h-3 text-gray-300"
          />
        )
      }
    }
    return stars
  }

  return (
    <div
      className="group relative bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden h-full flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/products/${product.id}`} className="flex flex-col h-full">
        {/* Imagen */}
        <div className="relative aspect-square overflow-hidden bg-gray-100 flex-shrink-0">
          {mainImage ? (
            <Image
              src={mainImage.image_url}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-500"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              Sin imagen
            </div>
          )}
          
          {hasDiscount && (
            <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-lg z-10">
              -{discountPercentage}%
            </span>
          )}

          <span className="absolute top-3 right-3 bg-yellow-400 text-gray-900 text-xs font-bold px-2 py-1 rounded-lg z-10 flex items-center gap-1">
            <Star className="w-3 h-3 fill-current" />
            Destacado
          </span>

          <button
            className="absolute top-3 right-3 bg-white p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-20"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
          >
            <Heart className="w-4 h-4 text-gray-600" />
          </button>

          <button
            onClick={handleAddToCart}
            className="absolute bottom-3 right-3 bg-blue-600 text-white p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 z-20 hover:bg-blue-700"
          >
            <ShoppingCart className="w-5 h-5" />
          </button>
        </div>

        {/* Información del producto */}
        <div className="p-4 flex-1 flex flex-col">
          
          {product.categories?.name && (
            <p className="text-xs text-blue-600 mb-1">
              {product.categories.name}
            </p>
          )}

          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 min-h-[3rem]">
            {product.name}
          </h3>

          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-gray-900">
              ${formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-gray-500 line-through">
                ${formatPrice(product.original_price!)}
              </span>
            )}
          </div>

          {/* Rating dinámico desde la base de datos */}
          <div className="flex items-center gap-1 mt-2">
            <div className="flex items-center gap-0.5">
              {renderStars()}
            </div>
            {product.rating ? (
              <span className="text-xs text-gray-600 ml-1">
                ({product.rating.toFixed(1)})
              </span>
            ) : (
              <span className="text-xs text-gray-400 ml-1">Sin reseñas</span>
            )}
          </div>

          <p className="text-xs text-gray-500 mt-2">
            {product.stock_quantity > 0 ? (
              <span className="text-green-600">✓ En stock</span>
            ) : (
              <span className="text-red-600">Sin stock</span>
            )}
          </p>
        </div>
      </Link>
    </div>
  )
}