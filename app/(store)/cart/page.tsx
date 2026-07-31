'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useCartStore } from '@/store/cart'
import { useUser } from '@/hooks/useUser'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, ShoppingBag, AlertCircle } from 'lucide-react'
import CartItem from '@/components/cart/CartItem'
import CartSummary from '@/components/cart/CartSummary'
import { useRouter } from 'next/navigation'

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, totalItems, clearCart } = useCartStore()
  const { user } = useUser()
  const [loaded, setLoaded] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [productStock, setProductStock] = useState<Record<string, number>>({})
  const [outOfStockItems, setOutOfStockItems] = useState<string[]>([])
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    setLoaded(true)
  }, [])

  // Cargar stock de productos
  useEffect(() => {
    const loadProductStock = async () => {
      const productIds = items.map(item => item.product_id)
      if (productIds.length === 0) return

      const { data } = await supabase
        .from('products')
        .select('id, stock_quantity, name')
        .in('id', productIds)

      if (data) {
        const stockMap: Record<string, number> = {}
        const outOfStock: string[] = []
        
        data.forEach(p => {
          stockMap[p.id] = p.stock_quantity
          if (p.stock_quantity === 0) {
            outOfStock.push(p.id)
          }
        })
        
        setProductStock(stockMap)
        setOutOfStockItems(outOfStock)
      }
    }

    loadProductStock()
  }, [items])

  // Cargar carrito desde Supabase si el usuario está logueado y no hay items locales
  useEffect(() => {
    if (user && items.length === 0) {
      loadCartFromSupabase()
    }
  }, [user])

  const loadCartFromSupabase = async () => {
    if (!user) return

    const { data } = await supabase
      .from('cart_items')
      .select(`
        product_id,
        quantity,
        products (
          id,
          name,
          price,
          image_urls
        )
      `)
      .eq('user_id', user.id)

    if (data) {
      // Limpiar carrito actual
      clearCart()
      
      // Agregar items de Supabase
      data.forEach((item: any) => {
        const product = item.products
        for (let i = 0; i < item.quantity; i++) {
          // Agregar uno por uno para respetar la estructura
          useCartStore.getState().addItem({
            product_id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image_url: product.image_urls?.[0]
          })
        }
      })
    }
  }

  const handleUpdateQuantity = async (id: string, newQuantity: number) => {
    updateQuantity(id, newQuantity)
    
    if (user) {
      await supabase
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('user_id', user.id)
        .eq('product_id', id)
    }
  }

  const handleRemoveItem = async (id: string) => {
    removeItem(id)
    
    if (user) {
      await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', id)
    }
  }

  const handleCheckout = () => {
    if (outOfStockItems.length > 0) {
      alert('Hay productos sin stock en tu carrito. Por favor, elimínalos para continuar.')
      return
    }
    router.push('/checkout')
  }

  if (!loaded) return null

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-16 bg-gray-50">
        <div className="bg-white p-12 rounded-2xl shadow-sm max-w-md text-center">
          <div className="bg-gray-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-12 h-12 text-gray-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-3">
            Tu carrito está vacío
          </h1>
          <p className="text-gray-500 mb-8">
            Parece que aún no has agregado productos a tu carrito.
            ¡Explorá nuestras categorías y encontrá lo que buscás!
          </p>
          <div className="space-y-3">
            <Link
              href="/products"
              className="block w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Ver productos
            </Link>
            <Link
              href="/categories"
              className="block w-full text-gray-600 hover:text-gray-900 transition-colors"
            >
              Explorar categorías
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header con navegación */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              href="/products"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Seguir comprando
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">
              Carrito de compras ({totalItems()} {totalItems() === 1 ? 'producto' : 'productos'})
            </h1>
          </div>

          {/* Badge de usuario logueado */}
          {user && (
            <div className="text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full">
              Carrito guardado
            </div>
          )}
        </div>

        {/* Alerta de productos sin stock */}
        {outOfStockItems.length > 0 && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-800">
                Algunos productos no tienen stock disponible
              </p>
              <p className="text-xs text-red-600 mt-1">
                Por favor, eliminá los productos sin stock para poder continuar con la compra.
              </p>
            </div>
          </div>
        )}

        {/* Grid principal */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Lista de productos */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <CartItem
                key={item.product_id}
                id={item.product_id}
                name={item.name}
                price={item.price}
                quantity={item.quantity}
                image_url={item.image_url}
                stock_quantity={productStock[item.product_id] || 99}
                onUpdateQuantity={handleUpdateQuantity}
                onRemove={handleRemoveItem}
                variant="page"
              />
            ))}

            {/* Botón para vaciar carrito */}
            <div className="flex justify-end pt-4">
              <button
                onClick={() => {
                  if (confirm('¿Estás seguro de que querés vaciar el carrito?')) {
                    clearCart()
                    if (user) {
                      supabase
                        .from('cart_items')
                        .delete()
                        .eq('user_id', user.id)
                    }
                  }
                }}
                className="text-sm text-gray-500 hover:text-red-600 transition-colors"
              >
                Vaciar carrito
              </button>
            </div>
          </div>

          {/* Resumen */}
          <div className="lg:col-span-1">
            <CartSummary
              subtotal={totalPrice()}
              itemCount={totalItems()}
              onCheckout={handleCheckout}
            />

            {/* Beneficios adicionales */}
            <div className="mt-4 bg-white rounded-lg p-4 text-sm">
              <h3 className="font-medium text-gray-900 mb-3">Beneficios de comprar con nosotros</h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-blue-600 rounded-full"></span>
                  Envío gratis en compras mayores a $50.000
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-blue-600 rounded-full"></span>
                  12 cuotas sin interés con tarjetas seleccionadas
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-blue-600 rounded-full"></span>
                  Devolución gratis en 30 días
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-blue-600 rounded-full"></span>
                  Garantía de 12 meses en todos los productos
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Productos sugeridos (opcional) */}
        <div className="mt-16">
          <h2 className="text-xl font-bold text-gray-900 mb-6">También te puede interesar</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-lg p-4 shadow-sm">
                <div className="aspect-square bg-gray-200 rounded-lg mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}