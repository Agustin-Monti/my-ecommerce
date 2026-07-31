'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createProduct, updateProduct } from './ProductActions'
import Image from 'next/image'
import { Upload, X } from 'lucide-react'

// Definir el tipo de ProductImage localmente si es necesario
interface ProductImage {
  id: string
  image_url: string
  is_primary: boolean
  display_order: number
}

// Definir el tipo de Category localmente
interface Category {
  id: string
  name: string
  slug: string
}

// Definir el tipo de Product que viene de la BD
interface DBProduct {
  id: string
  name: string
  description: string
  price: number
  original_price?: number | null
  discount?: number | null
  category_id: string
  categories?: Category
  images?: ProductImage[]
  stock_quantity: number
  is_weekly_offer?: boolean
  weekly_offer_expires_at?: string | null
  created_at: string
}

// Esquema de validación con Zod para el FORMULARIO
const productFormSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
  description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres'),
  price: z.number().min(1, 'El precio debe ser mayor a 0'),
  original_price: z.number().nullable().optional(),
  discount: z.number().min(0).max(100).nullable().optional(),
  category_id: z.string().uuid('Categoría inválida'),
  stock_quantity: z.number().min(0, 'El stock no puede ser negativo'),
  is_weekly_offer: z.boolean().default(false),
  weekly_offer_expires_at: z.string().nullable().optional(),
})

// Inferir el tipo desde el esquema
type ProductFormData = z.infer<typeof productFormSchema>

interface ProductFormProps {
  product?: DBProduct
  categories: { id: string; name: string }[]
}

export default function ProductForm({ product, categories }: ProductFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [images, setImages] = useState<File[]>([])
  const [existingImages, setExistingImages] = useState<ProductImage[]>(product?.images || [])
  const [removedImages, setRemovedImages] = useState<string[]>([])
  
  const isEditing = !!product

  // Preparar defaultValues
  const defaultValues: ProductFormData = product ? {
    name: product.name,
    description: product.description,
    price: Number(product.price),
    original_price: product.original_price ? Number(product.original_price) : null,
    discount: product.discount || null,
    category_id: product.category_id,
    stock_quantity: product.stock_quantity,
    is_weekly_offer: product.is_weekly_offer || false,
    weekly_offer_expires_at: product.weekly_offer_expires_at || null,
  } : {
    name: '',
    description: '',
    price: 0,
    original_price: null,
    discount: null,
    category_id: '',
    stock_quantity: 0,
    is_weekly_offer: false,
    weekly_offer_expires_at: null,
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
  })

  const watchIsWeeklyOffer = watch('is_weekly_offer')

  const removeExistingImage = (imageId: string) => {
    // Quitar de las imágenes existentes (desaparece de la vista)
    setExistingImages(prev => prev.filter(img => img.id !== imageId))
    // Agregar a la lista de eliminadas (para enviar al servidor)
    setRemovedImages(prev => [...prev, imageId])
  }

  const onSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true)
    
    try {
      const formData = new FormData()
      
      // Agregar campos del formulario
      Object.entries(data).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          formData.append(key, value.toString())
        }
      })
      
      // Agregar imágenes NUEVAS
      images.forEach(image => {
        formData.append('images', image)
      })
      
      // ✅ CORREGIDO: Enviar SOLO las imágenes ELIMINADAS
      if (removedImages.length > 0) {
        formData.append('removedImages', JSON.stringify(removedImages))
      }
      
      // ❌ NO enviar existingImages - el servidor ya sabe cuáles existen

      let result
      if (isEditing && product) {
        result = await updateProduct(product.id, formData)
      } else {
        result = await createProduct(formData)
      }

      if (result?.success) {
        router.push('/dashboard/products')
        router.refresh()
      } else {
        console.error(result?.errors)
        alert(result?.errors?.[0]?.message || 'Error al guardar el producto')
      }
    } catch (error) {
      console.error('Error submitting form:', error)
      alert('Error al enviar el formulario')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setImages(prev => [...prev, ...files])
  }

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }


  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Grid de 2 columnas para la información básica */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Nombre */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nombre del producto *
          </label>
          <input
            type="text"
            {...register('name')}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        {/* Descripción */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Descripción *
          </label>
          <textarea
            {...register('description')}
            rows={5}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>

        {/* Precio */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Precio de venta *
          </label>
          <input
            type="number"
            step="0.01"
            {...register('price', { valueAsNumber: true })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
          />
          {errors.price && (
            <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
          )}
        </div>

        {/* Precio original */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Precio original (opcional)
          </label>
          <input
            type="number"
            step="0.01"
            {...register('original_price', { valueAsNumber: true })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
          />
        </div>

        {/* Descuento */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Descuento % (opcional)
          </label>
          <input
            type="number"
            min="0"
            max="100"
            {...register('discount', { valueAsNumber: true })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
          />
        </div>

        {/* Stock */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Stock *
          </label>
          <input
            type="number"
            min="0"
            {...register('stock_quantity', { valueAsNumber: true })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
          />
          {errors.stock_quantity && (
            <p className="mt-1 text-sm text-red-600">{errors.stock_quantity.message}</p>
          )}
        </div>

        {/* Categoría */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Categoría *
          </label>
          <select
            {...register('category_id')}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
          >
            <option value="">Seleccionar categoría</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          {errors.category_id && (
            <p className="mt-1 text-sm text-red-600">{errors.category_id.message}</p>
          )}
        </div>
      </div>

      {/* Sección de oferta semanal */}
      <div className="border-t border-gray-200 pt-6">
        <div className="flex items-center gap-2 mb-4">
          <input
            type="checkbox"
            {...register('is_weekly_offer')}
            className="rounded border-gray-300 text-blue-600"
          />
          <label className="text-sm font-medium text-gray-700">
            ¿Es oferta semanal?
          </label>
        </div>

        {watchIsWeeklyOffer && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha de expiración
            </label>
            <input
              type="datetime-local"
              {...register('weekly_offer_expires_at')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}
      </div>

      {/* Sección de imágenes */}
      <div className="border-t border-gray-200 pt-6">
        <label className="block text-sm font-medium text-gray-700 mb-4">
          Imágenes del producto
        </label>

        {/* Imágenes existentes */}
        {existingImages.length > 0 && (
          <div className="mb-4">
            <p className="text-sm text-gray-500 mb-2">Imágenes actuales:</p>
            <div className="grid grid-cols-4 gap-4">
              {existingImages.map((image) => (
                <div key={image.id} className="relative group">
                  <div className="aspect-square rounded-lg overflow-hidden border border-gray-200">
                    <img
                      src={image.image_url}
                      alt="Producto"
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeExistingImage(image.id)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Imágenes nuevas */}
        {images.length > 0 && (
          <div className="mb-4">
            <p className="text-sm text-gray-500 mb-2">Imágenes nuevas:</p>
            <div className="grid grid-cols-4 gap-4">
              {images.map((file, index) => (
                <div key={index} className="relative group">
                  <div className="aspect-square rounded-lg overflow-hidden border border-gray-200">
                    <img
                      src={URL.createObjectURL(file)}
                      alt="Preview"
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Botón de subir imágenes */}
        <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
          <Upload className="w-4 h-4" />
          Subir imágenes
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
        </label>
        <p className="text-xs text-gray-500 mt-2">
          Máximo 5 imágenes. Formatos: JPG, PNG, WEBP
        </p>
      </div>

      {/* Botones de acción */}
      <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              {isEditing ? 'Actualizando...' : 'Creando...'}
            </>
          ) : (
            isEditing ? 'Actualizar producto' : 'Crear producto'
          )}
        </button>
      </div>
    </form>
  )
}