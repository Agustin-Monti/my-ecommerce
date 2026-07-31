'use client'

import AccountLayout from '@/components/account/AccountLayout'
import { Heart, ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

// Datos de ejemplo
const mockFavorites = [
  {
    id: '1',
    name: 'Termo Stanley Verde 1L',
    price: 89990,
    image: '/images/products/termo1.jpg',
    category: 'Termos'
  },
  {
    id: '2',
    name: 'Mate Imperial Camionero',
    price: 45990,
    image: '/images/products/mate1.jpg',
    category: 'Mates'
  },
  {
    id: '3',
    name: 'Matera de Cuero Vintage',
    price: 67990,
    image: '/images/products/matera1.jpg',
    category: 'Materas'
  },
  {
    id: '4',
    name: 'Bombilla Pico de Loro',
    price: 12990,
    image: '/images/products/bombilla1.jpg',
    category: 'Bombillas'
  }
]

export default function FavoritesPage() {
  const formatPrice = (price: number) => {
    return price.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  return (
    <AccountLayout 
      title="Mis Favoritos" 
      description="Productos que te gustaron"
    >
      <div className="bg-white rounded-xl shadow-sm p-6">
        {mockFavorites.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No tenés favoritos aún
            </h3>
            <p className="text-gray-500 mb-6">
              Guardá tus productos favoritos y aparecerán aquí.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Explorar productos
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockFavorites.map((product) => (
              <div
                key={product.id}
                className="group relative bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
              >
                <Link href={`/products/${product.id}`}>
                  <div className="relative aspect-square bg-gray-100">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        Sin imagen
                      </div>
                    )}
                    <button
                      className="absolute top-2 right-2 bg-white p-2 rounded-full shadow-md hover:bg-red-50 transition-colors"
                      onClick={(e) => {
                        e.preventDefault()
                        // Lógica para quitar de favoritos
                      }}
                    >
                      <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                    </button>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-blue-600 mb-1">{product.category}</p>
                    <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">
                      {product.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-gray-900">
                        ${formatPrice(product.price)}
                      </span>
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          // Lógica para agregar al carrito
                        }}
                        className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </AccountLayout>
  )
}