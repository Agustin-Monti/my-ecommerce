'use server'

import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// Función para generar slug
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim()
}

// Esquema de validación
const categorySchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  description: z.string().optional(),
  display_order: z.coerce.number().min(0).default(0),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
})

type CategoryFormData = z.infer<typeof categorySchema>

export async function createCategory(formData: FormData) {
  try {
    const rawData = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      display_order: formData.get('display_order'),
      is_featured: formData.get('is_featured') === 'true',
      is_active: formData.get('is_active') === 'true',
    }

    const validatedData = categorySchema.parse(rawData)
    const supabase = await createClient()

    // Generar slug
    const slug = generateSlug(validatedData.name)
    
    // Verificar si el slug ya existe
    const { data: existing } = await supabase
      .from('categories')
      .select('slug')
      .eq('slug', slug)
      .maybeSingle()

    const finalSlug = existing 
      ? `${slug}-${Math.floor(Math.random() * 1000)}`
      : slug

    // Crear categoría
    const { data: category, error } = await supabase
      .from('categories')
      .insert({
        name: validatedData.name,
        slug: finalSlug,
        description: validatedData.description || null,
        display_order: validatedData.display_order,
        is_featured: validatedData.is_featured,
        is_active: validatedData.is_active,
      })
      .select()
      .single()

    if (error) throw error

    // Subir imagen si existe
    const imageFile = formData.get('image') as File | null
    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop()
      const fileName = `category/${category.id}/image.${fileExt}`
      
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, imageFile)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName)

      // Actualizar la categoría con la URL de la imagen
      const { error: updateError } = await supabase
        .from('categories')
        .update({ image_url: publicUrl })
        .eq('id', category.id)

      if (updateError) throw updateError
    }

    revalidatePath('/dashboard/categories')
    return { success: true, category }

  } catch (error) {
    console.error('Error creating category:', error)
    
    if (error instanceof z.ZodError) {
      return { 
        success: false, 
        errors: error.errors.map(e => ({ 
          field: e.path.join('.'), 
          message: e.message 
        }))
      }
    }
    
    return { 
      success: false, 
      errors: [{ message: 'Error al crear la categoría' }] 
    }
  }
}


export async function updateCategory(id: string, formData: FormData) {
  
  try {
    const rawData = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      display_order: formData.get('display_order'),
      is_featured: formData.get('is_featured') === 'true',
      is_active: formData.get('is_active') === 'true',
    }


    const validatedData = categorySchema.parse(rawData)
    const supabase = await createClient()

    // Obtener categoría actual
    const { data: currentCategory, error: fetchError } = await supabase
      .from('categories')
      .select('name, slug, image_url')
      .eq('id', id)
      .single()

    if (fetchError) throw fetchError

    // Verificar si el nombre cambió para actualizar slug
    let slugToUpdate = undefined
    if (currentCategory && currentCategory.name !== validatedData.name) {
      slugToUpdate = generateSlug(validatedData.name)
      
      const { data: existing } = await supabase
        .from('categories')
        .select('slug')
        .eq('slug', slugToUpdate)
        .neq('id', id)
        .maybeSingle()

      if (existing) {
        slugToUpdate = `${slugToUpdate}-${Math.floor(Math.random() * 1000)}`
      }
    }

    // Preparar datos de actualización
    const updateData: any = {
      name: validatedData.name,
      description: validatedData.description || null,
      display_order: validatedData.display_order,
      is_featured: validatedData.is_featured,
      is_active: validatedData.is_active,
    }

    if (slugToUpdate) {
      updateData.slug = slugToUpdate
    }

    // Manejo de imagen
    const imageFile = formData.get('image') as File | null
    const removeCurrentImage = formData.get('removeCurrentImage') === 'true'


    // Si hay nueva imagen o se pide eliminar la actual
    if (imageFile || removeCurrentImage) {
      
      // Eliminar imagen anterior si existe
      if (currentCategory?.image_url) {
        
        const oldPath = currentCategory.image_url.split('/product-images/')[1]
        
        if (oldPath) {
          const { data: removeData, error: removeError } = await supabase.storage
            .from('product-images')
            .remove([oldPath])
          
          if (removeError) {
          } else {
            console.log('✅ Imagen anterior eliminada correctamente:', removeData)
          }
        } else {
          console.log('⚠️ No se pudo extraer el path de la URL')
        }
      } else {
        console.log('ℹ️ No hay imagen anterior para eliminar')
      }

      // Si hay nueva imagen, subirla
      if (imageFile) {
        
        
        const fileExt = imageFile.name.split('.').pop()
        const timestamp = Date.now()
        const fileName = `category/${id}/image-${timestamp}.${fileExt}`
       
        
        const { error: uploadError, data: uploadData } = await supabase.storage
          .from('product-images')
          .upload(fileName, imageFile)

        if (uploadError) {
          console.error('❌ Error al subir nueva imagen:', uploadError)
          throw uploadError
        }
        
        console.log('✅ Imagen subida correctamente:', uploadData)

        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName)
        
        updateData.image_url = publicUrl
        
      } else {
        updateData.image_url = null
      }
    } else {
      console.log('ℹ️ No hay cambios en la imagen')
    }

    // Actualizar categoría
    
    const { error } = await supabase
      .from('categories')
      .update(updateData)
      .eq('id', id)

    if (error) throw error

    console.log('✅ Categoría actualizada correctamente')
    revalidatePath('/dashboard/categories')
    revalidatePath(`/categories/${id}`)
    return { success: true }

  } catch (error) {
    console.error('❌ Error updating category:', error)
    
    if (error instanceof z.ZodError) {
      return { 
        success: false, 
        errors: error.errors.map(e => ({ 
          field: e.path.join('.'), 
          message: e.message 
        }))
      }
    }
    
    return { 
      success: false, 
      errors: [{ message: 'Error al actualizar la categoría' }] 
    }
  }
}

export async function deleteCategory(id: string) {
  const supabase = await createClient()
  
  try {
    // Verificar si hay productos usando esta categoría
    const { count } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('category_id', id)

    if (count && count > 0) {
      return { 
        success: false, 
        error: `No se puede eliminar la categoría porque tiene ${count} producto${count > 1 ? 's' : ''} asociado${count > 1 ? 's' : ''}` 
      }
    }

    // Obtener la imagen para eliminarla del storage
    const { data: category } = await supabase
      .from('categories')
      .select('image_url')
      .eq('id', id)
      .single()

    // Eliminar imagen del storage si existe
    if (category?.image_url) {
      // Extraer el path después de '/public/'
      const imagePath = category.image_url.split('/product-images/')[1]
      if (imagePath) {
        const { error: storageError } = await supabase.storage
          .from('product-images')
          .remove([imagePath])
        
        if (storageError) {
          console.error('Error deleting image from storage:', storageError)
          // No lanzamos error para no interrumpir la eliminación de la categoría
        }
      }
    }

    // Eliminar la categoría
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)

    if (error) throw error

    revalidatePath('/dashboard/categories')
    return { success: true }

  } catch (error) {
    console.error('Error deleting category:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Error al eliminar la categoría' 
    }
  }
}