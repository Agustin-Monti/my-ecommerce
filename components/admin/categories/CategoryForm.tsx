'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createCategory, updateCategory } from './CategoryActions'
import { Upload, X } from 'lucide-react'
import Image from 'next/image'

const categorySchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  description: z.string().optional(),
  display_order: z.number().min(0).default(0),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
})

type CategoryFormData = z.infer<typeof categorySchema>

interface Category {
  id: string
  name: string
  slug: string
  description?: string | null
  image_url?: string | null
  display_order: number
  is_featured: boolean
  is_active: boolean
}

interface CategoryFormProps {
  category?: Category
}

export default function CategoryForm({ category }: CategoryFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(category?.image_url || null)
  const [existingImage, setExistingImage] = useState<string | null>(category?.image_url || null)
  const [removeCurrentImage, setRemoveCurrentImage] = useState(false)
  
  const isEditing = !!category

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: category ? {
      name: category.name,
      description: category.description || '',
      display_order: category.display_order,
      is_featured: category.is_featured,
      is_active: category.is_active,
    } : {
      name: '',
      description: '',
      display_order: 0,
      is_featured: false,
      is_active: true,
    }
  })

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const previewUrl = URL.createObjectURL(file)
      setImagePreview(previewUrl)
      // Si es edición y se sube nueva imagen, marcamos para eliminar la anterior
      if (isEditing && existingImage) {
        setRemoveCurrentImage(true)
      }
    }
  }

  const removeImage = () => {
    setImageFile(null)
    setImagePreview(null)
    if (isEditing && existingImage) {
      setRemoveCurrentImage(true)
    }
  }

  const onSubmit = async (data: CategoryFormData) => {
    setIsSubmitting(true)
    
    try {
      const formData = new FormData()
      
      // Agregar campos del formulario
      Object.entries(data).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          formData.append(key, value.toString())
        }
      })
      
      // Agregar imagen nueva si existe
      if (imageFile) {
        formData.append('image', imageFile)
      }
      
      // Indicar si debemos eliminar la imagen actual (en edición)
      if (removeCurrentImage) {
        formData.append('removeCurrentImage', 'true')
      }

      let result
      if (isEditing && category) {
        result = await updateCategory(category.id, formData)
      } else {
        result = await createCategory(formData)
      }

      if (result?.success) {
        router.push('/dashboard/categories')
        router.refresh()
      } else {
        alert(result?.errors?.[0]?.message || 'Error al guardar la categoría')
      }
    } catch (error) {
      console.error('Error submitting form:', error)
      alert('Error al enviar el formulario')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
        {/* Nombre */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nombre de la categoría *
          </label>
          <input
            type="text"
            {...register('name')}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
            placeholder="Ej: Termos, Mates, etc."
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Descripción (opcional)
          </label>
          <textarea
            {...register('description')}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
            placeholder="Breve descripción de la categoría"
          />
        </div>

        {/* Imagen */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Imagen de la categoría
          </label>
          
          {/* Preview de imagen */}
          {imagePreview && (
            <div className="relative mb-4 w-48 h-48">
              <div className="relative w-full h-full rounded-lg overflow-hidden border border-gray-200">
                <Image
                  src={imagePreview}
                  alt="Preview"
                  fill
                  className="object-cover"
                />
              </div>
              <button
                type="button"
                onClick={removeImage}
                className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Botón de subir imagen */}
          {!imagePreview && (
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
              <Upload className="w-4 h-4" />
              {isEditing && existingImage ? 'Cambiar imagen' : 'Subir imagen'}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          )}

          {/* Info de imagen actual en edición */}
          {isEditing && existingImage && !imagePreview && !removeCurrentImage && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-sm text-gray-500">Imagen actual:</span>
              <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-gray-200">
                <Image
                  src={existingImage}
                  alt="Actual"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          )}
        </div>

        {/* Orden de visualización */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Orden de visualización
          </label>
          <input
            type="number"
            min="0"
            {...register('display_order', { valueAsNumber: true })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
          />
          <p className="text-xs text-gray-500 mt-1">
            Número más bajo = aparece primero
          </p>
        </div>

        {/* Checkboxes */}
        <div className="space-y-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              {...register('is_featured')}
              className="rounded border-gray-300 text-blue-600"
            />
            <span className="text-sm text-gray-700">Categoría destacada</span>
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              {...register('is_active')}
              className="rounded border-gray-300 text-blue-600"
            />
            <span className="text-sm text-gray-700">Categoría activa</span>
          </label>
        </div>
      </div>

      {/* Botones de acción */}
      <div className="flex justify-end gap-4">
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
              Guardando...
            </>
          ) : (
            isEditing ? 'Actualizar categoría' : 'Crear categoría'
          )}
        </button>
      </div>
    </form>
  )
}