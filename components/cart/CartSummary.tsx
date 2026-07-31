'use client'

import Link from 'next/link'
import { useUser } from '@/hooks/useUser'
import { Truck, Shield, CreditCard, Gift, ChevronRight } from 'lucide-react'

interface CartSummaryProps {
  subtotal: number
  itemCount: number
  shipping?: number
  discount?: number
  onCheckout?: () => void
  className?: string
}

export default function CartSummary({ 
  subtotal, 
  itemCount, 
  shipping = 0,
  discount = 0,
  onCheckout,
  className = ''
}: CartSummaryProps) {
  const { user } = useUser()

  const formatPrice = (price: number) => {
    return price.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  // Calcular total
  const shippingCost = shipping === 0 ? 0 : shipping
  const total = subtotal + shippingCost - discount
  const freeShippingThreshold = 50000
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal)

  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-100 sticky top-24 ${className}`}>
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Resumen de compra</h2>
        
        {/* Detalles */}
        <div className="space-y-3 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal ({itemCount} {itemCount === 1 ? 'producto' : 'productos'})</span>
            <span className="font-medium text-black">${formatPrice(subtotal)}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Envío</span>
            {shipping === 0 ? (
              <span className="text-green-600 font-medium">Gratis</span>
            ) : (
              <span className="font-medium">${formatPrice(shipping)}</span>
            )}
          </div>

          {discount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Descuento</span>
              <span className="text-red-600 font-medium">-${formatPrice(discount)}</span>
            </div>
          )}

          <div className="border-t border-gray-200 pt-3 mt-3">
            <div className="flex justify-between font-semibold">
              <span className='text-black'>Total</span>
              <span className="text-xl text-blue-600">${formatPrice(total)}</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">IVA incluido</p>
          </div>
        </div>

        {/* Barra de progreso de envío gratis */}
        {subtotal < freeShippingThreshold && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-700 flex items-center gap-1 mb-2">
              <Truck className="w-3 h-3" />
              Te faltan ${formatPrice(remainingForFreeShipping)} para envío gratis
            </p>
            <div className="h-1.5 bg-blue-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${(subtotal / freeShippingThreshold) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Botones de acción */}
        <div className="space-y-3">
          <button
            onClick={onCheckout}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 group"
          >
            Finalizar compra
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <Link
            href="/products"
            className="block w-full text-center text-sm text-gray-600 hover:text-gray-900 py-2"
          >
            Seguir comprando
          </Link>
        </div>

        {/* Beneficios / Sellos de confianza */}
        <div className="mt-6 pt-6 border-t border-gray-100">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2">
              <div className="bg-green-100 p-1.5 rounded-full">
                <Shield className="w-3 h-3 text-green-600" />
              </div>
              <span className="text-xs text-gray-600">Compra segura</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-blue-100 p-1.5 rounded-full">
                <Truck className="w-3 h-3 text-blue-600" />
              </div>
              <span className="text-xs text-gray-600">Envío garantizado</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-purple-100 p-1.5 rounded-full">
                <CreditCard className="w-3 h-3 text-purple-600" />
              </div>
              <span className="text-xs text-gray-600">12 cuotas</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-orange-100 p-1.5 rounded-full">
                <Gift className="w-3 h-3 text-orange-600" />
              </div>
              <span className="text-xs text-gray-600">Sorpresas</span>
            </div>
          </div>
        </div>

        {/* Autenticación */}
        {!user && (
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">
              ¿Ya tenés cuenta?{' '}
              <Link href="/login" className="text-blue-600 hover:underline font-medium">
                Iniciá sesión
              </Link>
              <br />
              para guardar tu carrito y comprar más rápido
            </p>
          </div>
        )}

        {/* Métodos de pago (simplificado) */}
        <div className="mt-4 flex justify-center gap-2">
          <div className="w-8 h-5 bg-gray-200 rounded"></div>
          <div className="w-8 h-5 bg-gray-200 rounded"></div>
          <div className="w-8 h-5 bg-gray-200 rounded"></div>
          <div className="w-8 h-5 bg-gray-200 rounded"></div>
        </div>
      </div>
    </div>
  )
}