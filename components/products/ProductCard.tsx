'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import { Product } from '@/types'
import { useCartStore } from '@/store/cart'
import { useState } from 'react'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const addItem = useCartStore((state) => state.addItem)

  // Obtener imágenes del array images
  const productImages = product.images || []
  const hasMultipleImages = productImages.length > 1
  
  // Buscar imagen principal o tomar la primera
  const mainImage = productImages.find(img => img.is_primary) || productImages[0]
  const hoverImage = hasMultipleImages ? productImages[1] : mainImage

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    addItem({
      product_id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image_url: mainImage?.image_url // Usar la URL de la imagen principal
    })
  }

  const formatPrice = (price: number | string) => {
    const numPrice = typeof price === 'string' ? parseFloat(price) : price
    return numPrice.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const hasDiscount = product.original_price != null && 
                      Number(product.original_price) > Number(product.price)
  
  const discountPercentage = hasDiscount 
    ? Math.round(((Number(product.original_price) - Number(product.price)) / Number(product.original_price)) * 100)
    : (product.discount || 0)

  return (
    <Link 
      href={`/products/${product.id}`}
      className="group relative bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300 block w-full h-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Contenedor de imagen */}
      <div className="relative aspect-square w-full overflow-hidden bg-gray-100 rounded-t-lg">
        {/* Imagen principal */}
        <div className={`absolute inset-0 transition-opacity duration-500 ${isHovered ? 'opacity-0' : 'opacity-100'}`}>
          {mainImage ? (
            <Image
              src={mainImage.image_url}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              Sin imagen
            </div>
          )}
        </div>

        {/* Imagen secundaria (hover) */}
        {hasMultipleImages && hoverImage && (
          <div className={`absolute inset-0 transition-opacity duration-500 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
            <Image
              src={hoverImage.image_url}
              alt={`${product.name} - vista alternativa`}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          </div>
        )}

        {/* Etiqueta de descuento */}
        {hasDiscount && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-lg z-10">
            -{discountPercentage}%
          </span>
        )}

        {/* Botón de agregar al carrito */}
        <button
          onClick={handleAddToCart}
          className="absolute bottom-2 right-2 bg-white text-gray-900 p-2 rounded-full shadow-md hover:shadow-lg transition-all duration-300 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 z-10"
          aria-label="Agregar al carrito"
        >
          <ShoppingCart className="w-4 h-4" />
        </button>
      </div>

      {/* Información del producto */}
      <div className="p-3">
        {/* Categoría */}
        {product.categories?.name && (
          <p className="text-xs text-blue-600 mb-1">
            {product.categories.name}
          </p>
        )}

        {/* Título */}
        <h3 className="font-medium text-gray-900 text-sm mb-1 line-clamp-2 min-h-[2.5rem]">
          {product.name}
        </h3>

        {/* Precio */}
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-base font-bold text-gray-900">
            ${formatPrice(product.price)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-gray-500 line-through">
              ${formatPrice(product.original_price!)}
            </span>
          )}
        </div>

        {/* Stock y envío */}
        <div className="flex items-center justify-between">
          {/* Stock */}
          {product.stock_quantity > 0 ? (
            <span className="text-xs text-green-600">
              Stock
            </span>
          ) : (
            <span className="text-xs text-red-600">
              Sin stock
            </span>
          )}

          {/* Envío gratis */}
          <span className="text-xs text-gray-500">
            Gratis
          </span>
        </div>
      </div>
    </Link>
  )
}