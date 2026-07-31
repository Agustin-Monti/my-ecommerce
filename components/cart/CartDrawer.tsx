'use client'

import { Fragment, useEffect, useState } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { X, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { useCartStore } from '@/store/cart'
import { useUser } from '@/hooks/useUser'
import { createClient } from '@/lib/supabase/client'
import CartItem from './CartItem'
import CartSummary from './CartSummary'
import { useRouter } from 'next/navigation'

interface CartDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, removeItem, updateQuantity, totalPrice, totalItems, clearCart } = useCartStore()
  const { user } = useUser()
  const [syncing, setSyncing] = useState(false)
  const [productStock, setProductStock] = useState<Record<string, number>>({})
  const supabase = createClient()
  const router = useRouter()

  // Cargar stock de productos
  useEffect(() => {
    const loadProductStock = async () => {
      const productIds = items.map(item => item.product_id)
      if (productIds.length === 0) return

      const { data } = await supabase
        .from('products')
        .select('id, stock_quantity')
        .in('id', productIds)

      if (data) {
        const stockMap: Record<string, number> = {}
        data.forEach(p => {
          stockMap[p.id] = p.stock_quantity
        })
        setProductStock(stockMap)
      }
    }

    loadProductStock()
  }, [items])

  // Sincronizar con Supabase cuando el usuario está logueado
  useEffect(() => {
    if (user && items.length > 0) {
      syncCartWithSupabase()
    }
  }, [user, items])

  const syncCartWithSupabase = async () => {
    if (!user) return
    setSyncing(true)

    try {
      // Primero, eliminar items existentes
      await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id)

      // Insertar items actuales
      if (items.length > 0) {
        const cartItems = items.map(item => ({
          user_id: user.id,
          product_id: item.product_id,
          quantity: item.quantity
        }))
        
        await supabase
          .from('cart_items')
          .insert(cartItems)
      }
    } catch (error) {
      console.error('Error syncing cart:', error)
    } finally {
      setSyncing(false)
    }
  }

  const handleCheckout = () => {
    onClose()
    router.push('/checkout')
  }

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-in-out duration-500"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in-out duration-500"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-500"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-500"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-md">
                  <div className="flex h-full flex-col bg-white shadow-xl">
                    
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                      <Dialog.Title className="text-lg font-semibold flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5" />
                        Carrito de compras ({totalItems()})
                      </Dialog.Title>
                      <button
                        onClick={onClose}
                        className="rounded-lg p-2 hover:bg-white/10 transition-colors"
                        aria-label="Cerrar carrito"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    {/* Lista de items */}
                    <div className="flex-1 overflow-y-auto px-4 py-4">
                      {items.length === 0 ? (
                        <div className="text-center py-12">
                          <ShoppingBag className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-600 mb-2">Tu carrito está vacío</p>
                          <p className="text-sm text-gray-500 mb-6">
                    ¿Aún no has elegido? ¡Aprovecha nuestras ofertas!
                          </p>
                          <button
                            onClick={onClose}
                            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Ver productos
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {items.map((item) => (
                            <CartItem
                              key={item.product_id}
                              id={item.product_id}
                              name={item.name}
                              price={item.price}
                              quantity={item.quantity}
                              image_url={item.image_url}
                              stock_quantity={productStock[item.product_id] || 99}
                              onUpdateQuantity={updateQuantity}
                              onRemove={removeItem}
                              variant="drawer"
                            />
                          ))}

                          {/* Sincronización con backend */}
                          {syncing && (
                            <p className="text-xs text-blue-600 text-center py-2">
                              Sincronizando carrito...
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Footer con resumen */}
                    {items.length > 0 && (
                      <div className="border-t border-gray-200">
                        <CartSummary
                          subtotal={totalPrice()}
                          itemCount={totalItems()}
                          onCheckout={handleCheckout}
                          className="border-0 shadow-none p-4"
                        />
                      </div>
                    )}
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  )
}