'use server'

import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'



// Función para generar slug a partir del nombre
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Eliminar caracteres especiales
    .replace(/\s+/g, '-') // Reemplazar espacios por guiones
    .replace(/--+/g, '-') // Reemplazar múltiples guiones por uno solo
    .trim()
}

// Definir el esquema de validación
const productSchema = z.object({
  name: z.string().min(3),
  description: z.string().min(10),
  price: z.coerce.number().min(1),
  original_price: z.coerce.number().nullable().optional(),
  discount: z.coerce.number().min(0).max(100).nullable().optional(),
  category_id: z.string().uuid(),
  stock_quantity: z.coerce.number().min(0),
  is_weekly_offer: z.boolean().default(false),
  weekly_offer_expires_at: z.string().nullable().optional(),
})

type ProductFormData = z.infer<typeof productSchema>

export async function createProduct(formData: FormData) {
  try {
    // Extraer datos del FormData
    const rawData = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      price: formData.get('price'),
      original_price: formData.get('original_price'),
      discount: formData.get('discount'),
      category_id: formData.get('category_id') as string,
      stock_quantity: formData.get('stock_quantity'),
      is_weekly_offer: formData.get('is_weekly_offer') === 'true',
      weekly_offer_expires_at: formData.get('weekly_offer_expires_at'),
    }

    // Validar con Zod
    const validatedData = productSchema.parse(rawData)

    // Generar slug a partir del nombre
    const slug = generateSlug(validatedData.name)
    
    // Verificar si el slug ya existe (opcional pero recomendado)
    const supabase = await createClient()
    
    const { data: existingProduct } = await supabase
      .from('products')
      .select('slug')
      .eq('slug', slug)
      .maybeSingle()

    // Si el slug existe, agregar un número aleatorio
    const finalSlug = existingProduct 
      ? `${slug}-${Math.floor(Math.random() * 1000)}`
      : slug

    // Crear el producto
    const { data: product, error } = await supabase
      .from('products')
      .insert({
        name: validatedData.name,
        slug: finalSlug, // 👈 AGREGAMOS EL SLUG
        description: validatedData.description,
        price: validatedData.price,
        original_price: validatedData.original_price,
        discount: validatedData.discount,
        category_id: validatedData.category_id,
        stock_quantity: validatedData.stock_quantity,
        is_weekly_offer: validatedData.is_weekly_offer,
        weekly_offer_expires_at: validatedData.weekly_offer_expires_at,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating product:', error)
      throw error
    }

    // Subir imágenes (si hay)
    const images = formData.getAll('images') as File[]
    
    if (images.length > 0) {
      for (let i = 0; i < images.length; i++) {
        const file = images[i]
        const fileExt = file.name.split('.').pop()
        
        const fileName = `products/${product.id}/${i}-${Date.now()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(fileName, file)

        if (uploadError) {
          console.error('Error uploading image:', uploadError)
          continue
        }

        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName)

        await supabase
          .from('product_images')
          .insert({
            product_id: product.id,
            image_url: publicUrl,
            is_primary: i === 0,
            display_order: i,
          })
      }
    }

    revalidatePath('/dashboard/products')
    return { success: true, product }

  } catch (error) {
    console.error('Error creating product:', error)
    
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
      errors: [{ message: 'Error al crear el producto' }] 
    }
  }
}

export async function updateProduct(id: string, formData: FormData) {
  try {
    const rawData = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      price: formData.get('price'),
      original_price: formData.get('original_price'),
      discount: formData.get('discount'),
      category_id: formData.get('category_id') as string,
      stock_quantity: formData.get('stock_quantity'),
      is_weekly_offer: formData.get('is_weekly_offer') === 'true',
      weekly_offer_expires_at: formData.get('weekly_offer_expires_at'),
    }

    const validatedData = productSchema.parse(rawData)
    const supabase = await createClient()

    // 1. Verificar si el nombre cambió para actualizar el slug
    const { data: currentProduct } = await supabase
      .from('products')
      .select('name, slug')
      .eq('id', id)
      .single()

    let slugToUpdate = undefined
    if (currentProduct && currentProduct.name !== validatedData.name) {
      // Generar nuevo slug
      slugToUpdate = generateSlug(validatedData.name)
      
      // Verificar si el nuevo slug ya existe (excluyendo el producto actual)
      const { data: existingProduct } = await supabase
        .from('products')
        .select('slug')
        .eq('slug', slugToUpdate)
        .neq('id', id)
        .maybeSingle()

      if (existingProduct) {
        slugToUpdate = `${slugToUpdate}-${Math.floor(Math.random() * 1000)}`
      }
    }

    // 2. Actualizar el producto
    const updateData: any = {
      name: validatedData.name,
      description: validatedData.description,
      price: validatedData.price,
      original_price: validatedData.original_price,
      discount: validatedData.discount,
      category_id: validatedData.category_id,
      stock_quantity: validatedData.stock_quantity,
      is_weekly_offer: validatedData.is_weekly_offer,
      weekly_offer_expires_at: validatedData.weekly_offer_expires_at,
    }

    // Solo actualizar el slug si cambió
    if (slugToUpdate) {
      updateData.slug = slugToUpdate
    }

    const { error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)

    if (error) throw error

    // 3. Manejo de imágenes NUEVAS
    const images = formData.getAll('images') as File[]
    
    if (images.length > 0) {
      // Obtener el display_order más alto actual
      const { data: existingImages } = await supabase
        .from('product_images')
        .select('display_order')
        .eq('product_id', id)
        .order('display_order', { ascending: false })
        .limit(1)

      const maxOrder = existingImages && existingImages.length > 0 
        ? existingImages[0].display_order 
        : 0

      for (let i = 0; i < images.length; i++) {
        const file = images[i]
        const fileExt = file.name.split('.').pop()
        const fileName = `products/${id}/${i}-${Date.now()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(fileName, file)

        if (uploadError) {
          console.error('Error uploading image:', uploadError)
          continue
        }

        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName)

        await supabase
          .from('product_images')
          .insert({
            product_id: id,
            image_url: publicUrl,
            is_primary: false, // Las nuevas no son principales por defecto
            display_order: maxOrder + i + 1,
          })
      }
    }

    // 4. Manejo de imágenes ELIMINADAS - CORREGIDO
    const removedImages = formData.get('removedImages')
    if (removedImages) {
      const imagesToRemove = JSON.parse(removedImages as string)
      
      if (imagesToRemove.length > 0) {
        // Obtener las URLs de las imágenes a eliminar
        const { data: imagesData } = await supabase
          .from('product_images')
          .select('image_url')
          .in('id', imagesToRemove)

        if (imagesData && imagesData.length > 0) {
          // Extraer paths de Storage
          const filePaths = imagesData.map(img => {
            const url = new URL(img.image_url)
            const pathMatch = url.pathname.match(/\/product-images\/(.+)$/)
            return pathMatch ? pathMatch[1] : null
          }).filter(Boolean)

          // Eliminar archivos de Storage
          if (filePaths.length > 0) {
            await supabase.storage
              .from('product-images')
              .remove(filePaths as string[])
          }
        }

        // Eliminar registros de product_images
        await supabase
          .from('product_images')
          .delete()
          .in('id', imagesToRemove)
      }
    }

    // 5. Si se eliminó la imagen principal, establecer una nueva
    if (removedImages) {
      const imagesToRemove = JSON.parse(removedImages as string)
      
      // Verificar si alguna de las eliminadas era la principal
      const { data: remainingImages } = await supabase
        .from('product_images')
        .select('id, is_primary')
        .eq('product_id', id)

      const hasPrimary = remainingImages?.some(img => img.is_primary)
      
      // Si no hay imagen principal y hay imágenes, establecer la primera como principal
      if (!hasPrimary && remainingImages && remainingImages.length > 0) {
        await supabase
          .from('product_images')
          .update({ is_primary: true })
          .eq('id', remainingImages[0].id)
      }
    }

    revalidatePath('/dashboard/products')
    revalidatePath(`/products/${id}`)
    return { success: true }

  } catch (error) {
    console.error('Error updating product:', error)
    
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
      errors: [{ message: 'Error al actualizar el producto' }] 
    }
  }
}

export async function deleteProduct(id: string) {
  console.log('🗑️ Iniciando eliminación del producto:', id)
  const supabase = await createClient()
  
  try {
    // 1. Obtener todas las imágenes del producto
    console.log('🔍 Buscando imágenes en product_images para producto:', id)
    const { data: images, error: fetchError } = await supabase
      .from('product_images')
      .select('id, image_url')
      .eq('product_id', id)

    if (fetchError) throw fetchError

    console.log(`✅ Imágenes encontradas en BD: ${images?.length || 0}`)

    // 2. Si hay imágenes, eliminarlas de Storage
    if (images && images.length > 0) {
      // Extraer los paths de Storage de las URLs - CORREGIDO
      const filePaths = images.map(img => {
        const url = new URL(img.image_url)
        // Tomar todo después de '/product-images/'
        const path = url.pathname.split('/product-images/')[1]
        console.log('Path extraído para Storage:', path)
        return path
      }).filter(Boolean) as string[]

      console.log('📦 Paths a eliminar de Storage:', filePaths)

      if (filePaths.length > 0) {
        const { error: storageError, data } = await supabase.storage
          .from('product-images')
          .remove(filePaths)

        if (storageError) {
          console.error('❌ Error de Storage:', storageError)
          throw storageError
        }
        
        console.log('✅ Archivos eliminados de Storage:', data)
      }

      // 3. Eliminar registros de product_images
      console.log('🗑️ Eliminando registros de product_images...')
      const { error: deleteImagesError } = await supabase
        .from('product_images')
        .delete()
        .eq('product_id', id)

      if (deleteImagesError) throw deleteImagesError
    }

    // 4. Eliminar el producto
    console.log('🗑️ Eliminando producto...')
    const { error: deleteProductError } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    if (deleteProductError) throw deleteProductError

    console.log('✅ Producto eliminado correctamente')
    revalidatePath('/dashboard/products')
    return { success: true }

  } catch (error) {
    console.error('❌ Error:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Error al eliminar el producto' 
    }
  }
}