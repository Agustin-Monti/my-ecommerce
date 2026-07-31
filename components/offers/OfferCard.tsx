'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart, Clock, Zap } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { useState, useEffect } from 'react'
import { Product } from '@/types'

interface OfferCardProps {
  product: Product
}

export default function OfferCard({ product }: OfferCardProps) {
  const [timeLeft, setTimeLeft] = useState<string>('')
  const [currentImage, setCurrentImage] = useState<string>('')
  const addItem = useCartStore((state) => state.addItem)

  // Obtener la imagen principal del producto
  useEffect(() => {
    if (product.images && product.images.length > 0) {
      const primaryImage = product.images.find(img => img.is_primary) || product.images[0]
      setCurrentImage(primaryImage.image_url)
    }
  }, [product.images])

  // Usar los campos existentes
  const hasDiscount = product.discount && product.discount > 0
  const salePrice = product.price
  const originalPrice = product.original_price
  const discountPercentage = product.discount

  const formatPrice = (price: number | string) => {
    const numPrice = typeof price === 'string' ? parseFloat(price) : price
    return numPrice.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  // Calcular tiempo restante para ofertas semanales
  useEffect(() => {
    if (!product.weekly_offer_expires_at) return

    const calculateTimeLeft = () => {
      const now = new Date()
      const end = new Date(product.weekly_offer_expires_at!)
      const diff = end.getTime() - now.getTime()

      if (diff <= 0) return 'Expirada'

      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

      if (hours > 24) {
        const days = Math.floor(hours / 24)
        return `${days} día${days > 1 ? 's' : ''}`
      }
      return `${hours}h ${minutes}m`
    }

    setTimeLeft(calculateTimeLeft())

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft())
    }, 60000)

    return () => clearInterval(timer)
  }, [product.weekly_offer_expires_at])

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    addItem({
      product_id: product.id,
      name: product.name,
      price: salePrice,
      quantity: 1,
      image_url: currentImage
    })
  }

  if (!hasDiscount) return null

  return (
    <Link
      href={`/products/${product.id}`}
      className="group relative bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 block"
    >
      {/* Badge de descuento grande */}
      <div className="absolute top-3 left-3 z-10">
        <span className="bg-red-500 text-white font-bold px-3 py-1.5 rounded-lg shadow-lg">
          -{discountPercentage}%
        </span>
      </div>

      {/* Badge de Oferta Semanal */}
      {product.is_weekly_offer && (
        <div className="absolute top-3 right-3 z-10">
          <span className="bg-purple-600 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-lg flex items-center gap-1">
            <Zap className="w-3 h-3" />
            SEMANAL
          </span>
        </div>
      )}

      {/* Imagen */}
      <div className="relative aspect-square overflow-hidden bg-gray-100 rounded-t-xl">
        {currentImage ? (
          <Image
            src={currentImage}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            Sin imagen
          </div>
        )}

        {/* Temporizador (solo para ofertas semanales) */}
        {product.is_weekly_offer && timeLeft && timeLeft !== 'Expirada' && (
          <div className="absolute bottom-3 left-3 right-3 z-10">
            <div className="bg-black/70 text-white text-xs py-1.5 px-3 rounded-lg backdrop-blur-sm flex items-center justify-center gap-1">
              <Clock className="w-3 h-3" />
              <span>Termina en: {timeLeft}</span>
            </div>
          </div>
        )}

        {/* Miniaturas (hover) - opcional */}
        {product.images && product.images.length > 1 && (
          <div className="absolute bottom-3 left-3 right-3 flex justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-20">
            {product.images.slice(0, 3).map((img, idx) => (
              <div
                key={img.id}
                className={`w-2 h-2 rounded-full ${
                  img.image_url === currentImage ? 'bg-white' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Información */}
      <div className="p-4">
        {/* Categoría */}
        {product.categories?.name && (
          <p className="text-xs text-blue-600 mb-1">
            {product.categories.name}
          </p>
        )}

        {/* Título */}
        <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">
          {product.name}
        </h3>

        {/* Precios */}
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-xl font-bold text-red-600">
            ${formatPrice(salePrice)}
          </span>
          {originalPrice && (
            <span className="text-sm text-gray-500 line-through">
              ${formatPrice(originalPrice)}
            </span>
          )}
        </div>

        {/* Stock y botón */}
        <div className="flex items-center justify-between">
          {product.stock_quantity < 20 && (
            <p className="text-xs text-orange-600">
              ¡Quedan {product.stock_quantity}!
            </p>
          )}
          <button
            onClick={handleAddToCart}
            className="ml-auto bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors"
            aria-label="Agregar al carrito"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Link>
  )
}