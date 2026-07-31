'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react'
import { useState } from 'react'

interface CartItemProps {
  id: string
  name: string
  price: number
  quantity: number
  image_url?: string
  stock_quantity?: number
  onUpdateQuantity: (id: string, quantity: number) => void
  onRemove: (id: string) => void
  variant?: 'drawer' | 'page' // Para adaptarse al contexto
}

export default function CartItem({ 
  id,
  name, 
  price, 
  quantity, 
  image_url,
  stock_quantity = 99,
  onUpdateQuantity,
  onRemove,
  variant = 'page'
}: CartItemProps) {
  const [isRemoving, setIsRemoving] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  const formatPrice = (price: number) => {
    return price.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const handleUpdateQuantity = async (newQuantity: number) => {
    if (newQuantity < 1 || newQuantity > stock_quantity) return
    
    setIsUpdating(true)
    await onUpdateQuantity(id, newQuantity)
    setIsUpdating(false)
  }

  const handleRemove = async () => {
    setIsRemoving(true)
    await onRemove(id)
  }

  // Variante para el drawer (más compacta)
  if (variant === 'drawer') {
    return (
      <div className={`flex gap-3 py-3 border-b border-gray-100 ${isRemoving ? 'opacity-50' : ''}`}>
        {/* Imagen */}
        <Link href={`/products/${id}`} className="relative h-16 w-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 group">
          {image_url ? (
            <Image
              src={image_url}
              alt={name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <ShoppingBag className="w-6 h-6" />
            </div>
          )}
        </Link>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between gap-2">
            <Link 
              href={`/products/${id}`}
              className="text-sm font-medium text-gray-900 hover:text-blue-600 line-clamp-2 flex-1"
            >
              {name}
            </Link>
            <button
              onClick={handleRemove}
              disabled={isRemoving}
              className="text-gray-400 hover:text-red-500 disabled:opacity-50 p-1"
              aria-label="Eliminar"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          
          <p className="text-xs text-gray-500 mt-1">
            ${formatPrice(price)} c/u
          </p>

          {/* Selector de cantidad compacto */}
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center border rounded-md">
              <button
                onClick={() => handleUpdateQuantity(quantity - 1)}
                disabled={quantity <= 1 || isUpdating}
                className="p-1 hover:bg-gray-100 disabled:opacity-50 rounded-l-md text-black"
                aria-label="Disminuir cantidad"
              >
                <Minus className="w-3 h-3 text-black" />
              </button>
              <span className="w-8 text-center text-xs font-medium text-black">
                {quantity}
              </span>
              <button
                onClick={() => handleUpdateQuantity(quantity + 1)}
                disabled={quantity >= stock_quantity || isUpdating}
                className="p-1 hover:bg-gray-100 disabled:opacity-50 rounded-r-md text-black"
                aria-label="Aumentar cantidad"
              >
                <Plus className="w-3 h-3 text-black" />
              </button>
            </div>
            <span className="text-sm font-medium text-black">
              ${formatPrice(price * quantity)}
            </span>
          </div>

          {stock_quantity <= 5 && (
            <p className="text-xs text-orange-600 mt-1">
              ¡Últimas {stock_quantity} unidades!
            </p>
          )}
        </div>
      </div>
    )
  }

  // Variante para la página de carrito (más espaciosa)
  return (
    <div className={`flex gap-6 p-4 bg-white rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow ${isRemoving ? 'opacity-50' : ''}`}>
      {/* Imagen */}
      <Link href={`/products/${id}`} className="relative h-24 w-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 group">
        {image_url ? (
          <Image
            src={image_url}
            alt={name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <ShoppingBag className="w-8 h-8" />
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="flex-1">
        <div className="flex justify-between">
          <div>
            <Link 
              href={`/products/${id}`}
              className="font-medium text-gray-900 hover:text-blue-600 text-lg"
            >
              {name}
            </Link>
            <p className="text-sm text-gray-500 mt-1">
              Precio unitario: ${formatPrice(price)}
            </p>
          </div>
          <button
            onClick={handleRemove}
            disabled={isRemoving}
            className="text-gray-400 hover:text-red-500 disabled:opacity-50 p-2 hover:bg-red-50 rounded-lg transition-colors"
            aria-label="Eliminar producto"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>

        {/* Selector de cantidad */}
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">Cantidad:</span>
            <div className="flex items-center rounded-lg border">
              <button
                onClick={() => handleUpdateQuantity(quantity - 1)}
                disabled={quantity <= 1 || isUpdating}
                className="p-2 hover:bg-gray-100 disabled:opacity-50 rounded-l-lg text-black"
                aria-label="Disminuir cantidad"
              >
                <Minus className="w-4 h-4 text-black" />
              </button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <button
                onClick={() => handleUpdateQuantity(quantity + 1)}
                disabled={quantity >= stock_quantity || isUpdating}
                className="p-2 hover:bg-gray-100 disabled:opacity-50 rounded-r-lg text-black"
                aria-label="Aumentar cantidad"
              >
                <Plus className="w-4 h-4 text-black" />
              </button>
            </div>
            {stock_quantity <= 5 && (
              <span className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded-full">
                ¡Últimas {stock_quantity}!
              </span>
            )}
          </div>

          {/* Subtotal */}
          <div className="text-right">
            <p className="text-sm text-gray-500">Subtotal</p>
            <p className="text-xl font-bold text-black">
              ${formatPrice(price * quantity)}
            </p>
          </div>
        </div>

        {isUpdating && (
          <p className="text-xs text-blue-600 mt-2">Actualizando...</p>
        )}
      </div>
    </div>
  )
}