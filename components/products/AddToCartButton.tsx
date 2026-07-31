'use client'

import { useState } from 'react'
import { ShoppingCart, Check, Minus, Plus } from 'lucide-react'
import { useCartStore } from '@/store/cart'

// Definimos una interfaz más flexible que acepte tanto el producto antiguo como el nuevo
interface CartProduct {
  id: string
  name: string
  price: number
  stock_quantity: number
  image_urls?: string[] | null  // Para el formato antiguo
  images?: Array<{ image_url: string }> | null  // Para el formato nuevo con tabla
  discount?: number | null
  original_price?: number | null
}

interface AddToCartButtonProps {
  product: CartProduct
  className?: string
  showQuantity?: boolean
}

export default function AddToCartButton({ 
  product, 
  className = '',
  showQuantity = true 
}: AddToCartButtonProps) {
  const [quantity, setQuantity] = useState(1)
  const [isAdded, setIsAdded] = useState(false)
  const addItem = useCartStore((state) => state.addItem)

  // Obtener la primera imagen disponible (ya sea de image_urls o de images)
  const getFirstImage = () => {
    if (product.image_urls && product.image_urls.length > 0) {
      return product.image_urls[0]
    }
    if (product.images && product.images.length > 0) {
      return product.images[0].image_url
    }
    return undefined
  }

  const handleAddToCart = () => {
    addItem({
      product_id: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity,
      image_url: getFirstImage()
    })

    setIsAdded(true)
    setTimeout(() => setIsAdded(false), 2000)
  }

  const incrementQuantity = () => {
    if (quantity < product.stock_quantity) {
      setQuantity(prev => prev + 1)
    }
  }

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1)
    }
  }

  const isOutOfStock = product.stock_quantity === 0

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Selector de cantidad */}
      {showQuantity && !isOutOfStock && (
        <div className="flex items-center gap-3">
          <span className="text-gray-700">Cantidad:</span>
          <div className="flex items-center rounded-lg border-2 border-gray-300 text-gray-700">
            <button
              onClick={decrementQuantity}
              disabled={quantity <= 1}
              className="p-2 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Disminuir cantidad"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-12 text-center font-medium">{quantity}</span>
            <button
              onClick={incrementQuantity}
              disabled={quantity >= product.stock_quantity}
              className="p-2 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Aumentar cantidad"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <span className="text-sm text-gray-500">
            {product.stock_quantity} disponibles
          </span>
        </div>
      )}

      {/* Botón de agregar al carrito */}
      <button
        onClick={handleAddToCart}
        disabled={isOutOfStock}
        className={`
          w-full flex items-center justify-center gap-2 px-6 py-3 
          font-semibold rounded-lg transition-all duration-300
          ${isOutOfStock 
            ? 'bg-gray-300 cursor-not-allowed text-gray-500' 
            : isAdded
              ? 'bg-green-500 text-white hover:bg-green-600'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }
        `}
      >
        {isOutOfStock ? (
          'Sin stock'
        ) : isAdded ? (
          <>
            <Check className="w-5 h-5" />
            ¡Agregado!
          </>
        ) : (
          <>
            <ShoppingCart className="w-5 h-5" />
            Agregar al carrito ${(product.price * quantity).toFixed(2)}
          </>
        )}
      </button>

      {/* Información adicional */}
      {!isOutOfStock && product.stock_quantity <= 5 && (
        <p className="text-sm text-orange-600 text-center">
          ¡Últimas {product.stock_quantity} unidades!
        </p>
      )}
    </div>
  )
}