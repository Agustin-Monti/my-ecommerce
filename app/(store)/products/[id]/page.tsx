'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { notFound } from 'next/navigation'
import AddToCartButton from '@/components/products/AddToCartButton'
import Image from 'next/image'
import { 
  Star, 
  Truck, 
  Shield, 
  RotateCcw, 
  Check, 
  Heart,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react'

interface ProductImage {
  id: string
  image_url: string
  alt_text: string | null
  is_primary: boolean
  display_order: number
}

interface Product {
  id: string
  name: string
  description: string
  price: number
  original_price: number | null
  discount: number | null
  stock_quantity: number
  category: string
  categories: {
    name: string
    slug: string
  }
  images: ProductImage[]
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState<ProductImage | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    loadProduct()
  }, [])

  const loadProduct = async () => {
    const { id } = await params
    
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        categories:category_id (
          name,
          slug
        ),
        images:product_images (
          id,
          image_url,
          alt_text,
          is_primary,
          display_order
        )
      `)
      .eq('id', id)
      .order('display_order', { ascending: true, foreignTable: 'product_images' })
      .single()
    
    if (error || !data) {
      notFound()
    }

    setProduct(data)
    setSelectedImage(data.images?.find((img: ProductImage) => img.is_primary) || data.images?.[0])
    setLoading(false)
  }

  const formatPrice = (price: number | string) => {
    const numPrice = typeof price === 'string' ? parseFloat(price) : price
    return numPrice.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const hasDiscount = product?.original_price != null && 
                      Number(product.original_price) > Number(product.price)
  const discountPercentage = hasDiscount && product?.original_price
    ? Math.round(((Number(product.original_price) - Number(product.price)) / Number(product.original_price)) * 100)
    : 0

  const nextImage = () => {
    if (!product?.images || !selectedImage) return
    const currentIndex = product.images.findIndex(img => img.id === selectedImage.id)
    const nextIndex = (currentIndex + 1) % product.images.length
    setSelectedImage(product.images[nextIndex])
  }

  const prevImage = () => {
    if (!product?.images || !selectedImage) return
    const currentIndex = product.images.findIndex(img => img.id === selectedImage.id)
    const prevIndex = (currentIndex - 1 + product.images.length) % product.images.length
    setSelectedImage(product.images[prevIndex])
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="aspect-square bg-gray-200 rounded-2xl"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-12 bg-gray-200 rounded w-1/3"></div>
              <div className="h-24 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!product) return null

  const images = product.images || []
  const primaryImage = images.find(img => img.is_primary) || images[0]

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm mb-8">
        <ol className="flex items-center gap-2 text-gray-500">
          <li><a href="/" className="hover:text-gray-700">Inicio</a></li>
          <li>/</li>
          <li><a href="/products" className="hover:text-gray-700">Productos</a></li>
          <li>/</li>
          <li className="text-gray-900 font-medium">{product.categories?.name}</li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* ========== GALERÍA DE IMÁGENES MEJORADA ========== */}
        <div className="space-y-4">
          {/* Imagen principal con navegación */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 group">
            {selectedImage ? (
              <>
                <Image
                  src={selectedImage.image_url}
                  alt={selectedImage.alt_text || product.name}
                  fill
                  className="object-cover cursor-zoom-in"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  onClick={() => setIsModalOpen(true)}
                />
                
                {/* Botones de navegación en la imagen principal */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-gray-300 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-gray-300 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                Sin imagen disponible
              </div>
            )}
            
            {/* Etiqueta de descuento */}
            {hasDiscount && (
              <span className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1.5 rounded-lg text-sm font-bold z-10">
                -{discountPercentage}% OFF
              </span>
            )}

            {/* Contador de imágenes */}
            {images.length > 1 && (
              <span className="absolute bottom-4 right-4 bg-black/50 text-white px-2 py-1 rounded-lg text-xs">
                {images.findIndex(img => img.id === selectedImage?.id) + 1} / {images.length}
              </span>
            )}
          </div>

          {/* Miniaturas */}
          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {images.map((image) => (
                <button
                  key={image.id}
                  onClick={() => setSelectedImage(image)}
                  className={`relative aspect-square rounded-lg overflow-hidden bg-gray-100 border-2 transition-all ${
                    image.id === selectedImage?.id
                      ? 'border-blue-500 ring-2 ring-blue-200'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <Image
                    src={image.image_url}
                    alt={image.alt_text || `${product.name} - miniatura`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 20vw, 10vw"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ========== INFORMACIÓN DEL PRODUCTO ========== */}
        <div className="space-y-6">
          {/* Categoría y estado */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
              {product.categories?.name}
            </span>
            {product.stock_quantity > 0 ? (
              <span className="text-sm text-green-600 flex items-center gap-1">
                <Check className="w-4 h-4" />
                En stock ({product.stock_quantity} disponibles)
              </span>
            ) : (
              <span className="text-sm text-red-600">Sin stock</span>
            )}
          </div>

          {/* Título */}
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className="w-5 h-5 fill-current text-yellow-400"
                />
              ))}
            </div>
            <span className="text-sm text-gray-500">(150 reseñas)</span>
          </div>

          {/* Precio */}
          <div className="space-y-2">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-gray-900">
                ${formatPrice(product.price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-xl text-gray-500 line-through">
                    ${formatPrice(product.original_price!)}
                  </span>
                  <span className="text-sm font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
                    Ahorras ${formatPrice(product.original_price! - product.price)}
                  </span>
                </>
              )}
            </div>
            <p className="text-sm text-gray-500">IVA incluido</p>
          </div>

          {/* Descripción */}
          <div className="prose prose-sm max-w-none">
            <h3 className="text-lg font-semibold text-gray-900">Descripción</h3>
            <p className="text-gray-600 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Botones de acción */}
          <div className="space-y-4 pt-4">
            <AddToCartButton product={product} />
            
            <button className="w-full flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-colors">
              <Heart className="w-5 h-5" />
              Agregar a favoritos
            </button>
          </div>

          {/* Características / Beneficios */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-gray-200">
            <div className="flex items-center gap-3">
              <Truck className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium text-gray-900">Envío gratis</p>
                <p className="text-xs text-gray-500">En compras +$50.000</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium text-gray-900">Garantía</p>
                <p className="text-xs text-gray-500">12 meses de garantía</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <RotateCcw className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium text-gray-900">Devolución</p>
                <p className="text-xs text-gray-500">30 días gratis</p>
              </div>
            </div>
          </div>

          {/* Información adicional */}
          <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
            <p className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" />
              Producto original con garantía de fábrica
            </p>
            <p className="flex items-center gap-2 mt-2">
              <Check className="w-4 h-4 text-green-600" />
              Factura A emitida (apta para responsables inscriptos)
            </p>
          </div>
        </div>
      </div>

      {/* ========== MODAL DE IMAGEN A PANTALLA COMPLETA ========== */}
      {isModalOpen && selectedImage && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center">
          <button
            onClick={() => setIsModalOpen(false)}
            className="absolute top-4 right-4 text-white hover:text-gray-300"
          >
            <X className="w-8 h-8" />
          </button>
          
          <button
            onClick={prevImage}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-3 rounded-full"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <div className="relative w-[90vw] h-[90vh]">
            <Image
              src={selectedImage.image_url}
              alt={selectedImage.alt_text || product.name}
              fill
              className="object-contain"
              priority
            />
          </div>
          
          <button
            onClick={nextImage}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-3 rounded-full"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Contador en modal */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-full text-sm">
            {images.findIndex(img => img.id === selectedImage.id) + 1} / {images.length}
          </div>
        </div>
      )}

      {/* Sección de productos relacionados */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Productos relacionados</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-square bg-gray-200 rounded-lg mb-3"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}