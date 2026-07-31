'use client'

import { useState, useEffect } from 'react'
import { 
  ShoppingBag, 
  Truck, 
  Shield, 
  CreditCard,
  ChevronDown,
  ChevronUp,
  Gift,
  Percent,
  Trash2
} from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { useUser } from '@/hooks/useUser'
import Image from 'next/image'
import Link from 'next/link'

export default function OrderSummary() {
  const [showDetails, setShowDetails] = useState(true)
  const [couponCode, setCouponCode] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)
  
  const { items, totalPrice, totalItems, removeItem, updateQuantity } = useCartStore()
  const { user } = useUser()

  const subtotal = totalPrice()
  const shipping = subtotal > 50000 ? 0 : 1500 // Envío gratis +$50.000
  const discount = couponApplied ? subtotal * 0.1 : 0
  const total = subtotal + shipping - discount

  const formatPrice = (price: number) => {
    return price.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const handleApplyCoupon = () => {
    if (couponCode.toUpperCase() === 'MATESHOP10') {
      setCouponApplied(true)
    } else {
      alert('Código inválido')
    }
  }

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    if (newQuantity < 1) return
    updateQuantity(productId, newQuantity)
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 text-center">
        <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-600 mb-4">Tu carrito está vacío</p>
        <Link
          href="/products"
          className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Ver productos
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden sticky top-24">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-blue-600" />
          <h2 className="font-semibold text-gray-900">Resumen del pedido</h2>
        </div>
        <span className="text-sm text-gray-500">
          {totalItems()} {totalItems() === 1 ? 'producto' : 'productos'}
        </span>
      </div>

      {/* Toggle para móvil */}
      <button
        onClick={() => setShowDetails(!showDetails)}
        className="lg:hidden w-full p-4 flex items-center justify-between text-sm text-gray-600 hover:bg-gray-50"
      >
        <span>Ver detalles del pedido</span>
        {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {/* Detalles del pedido */}
      <div className={`p-4 ${showDetails ? 'block' : 'hidden lg:block'}`}>
        {/* Lista de productos */}
        <div className="space-y-4 mb-4 max-h-96 overflow-y-auto">
          {items.map((item) => (
            <div key={item.product_id} className="flex gap-3 pb-4 border-b border-gray-100 last:border-0">
              {/* Imagen */}
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
                {item.image_url ? (
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    width={64}
                    height={64}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Info del producto */}
              <div className="flex-1">
                <div className="flex justify-between">
                  <Link 
                    href={`/products/${item.product_id}`}
                    className="text-sm font-medium text-gray-900 hover:text-blue-600 line-clamp-2 flex-1"
                  >
                    {item.name}
                  </Link>
                  <button
                    onClick={() => removeItem(item.product_id)}
                    className="text-gray-400 hover:text-red-600 ml-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="flex items-center justify-between mt-2">
                  {/* Selector de cantidad */}
                  <div className="flex items-center border rounded-md">
                    <button
                      onClick={() => handleQuantityChange(item.product_id, item.quantity - 1)}
                      className="px-2 py-1 text-gray-600 hover:bg-gray-100"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-sm text-gray-900">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(item.product_id, item.quantity + 1)}
                      className="px-2 py-1 text-gray-600 hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-sm font-bold text-gray-900">
                    ${formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Cupón de descuento */}
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <label className="block text-xs font-medium text-gray-700 mb-2">
            ¿Tenés un cupón?
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Ej: MATESHOP10"
              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
            />
            <button
              onClick={handleApplyCoupon}
              disabled={couponApplied}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                couponApplied
                  ? 'bg-green-100 text-green-700 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {couponApplied ? 'Aplicado' : 'Aplicar'}
            </button>
          </div>
        </div>

        {/* Detalle de precios */}
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium text-gray-900">${formatPrice(subtotal)}</span>
          </div>
          
          {discount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 flex items-center gap-1">
                <Percent className="w-3 h-3 text-green-600" />
                Descuento (10%)
              </span>
              <span className="font-medium text-green-600">-${formatPrice(discount)}</span>
            </div>
          )}

          <div className="flex justify-between text-sm">
            <span className="text-gray-600 flex items-center gap-1">
              <Truck className="w-3 h-3 text-green-600" />
              Envío
            </span>
            {shipping === 0 ? (
              <span className="text-green-600 font-medium">Gratis</span>
            ) : (
              <span className="font-medium text-gray-900">${formatPrice(shipping)}</span>
            )}
          </div>

          {shipping > 0 && (
            <p className="text-xs text-orange-600">
              ¡Agregá ${formatPrice(50000 - subtotal)} más para envío gratis!
            </p>
          )}
        </div>

        {/* Total */}
        <div className="flex justify-between items-center pt-4 border-t border-gray-200">
          <span className="text-base font-semibold text-gray-900">Total</span>
          <div className="text-right">
            <span className="text-2xl font-bold text-blue-600">${formatPrice(total)}</span>
            <p className="text-xs text-gray-500">IVA incluido</p>
          </div>
        </div>

        {/* Beneficios */}
        <div className="mt-6 space-y-2">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Shield className="w-4 h-4 text-green-600" />
            <span>Compra protegida. Datos seguros</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <CreditCard className="w-4 h-4 text-blue-600" />
            <span>Hasta 12 cuotas sin interés</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Gift className="w-4 h-4 text-purple-600" />
            <span>Envuelta para regalo sin cargo</span>
          </div>
        </div>
      </div>
    </div>
  )
}