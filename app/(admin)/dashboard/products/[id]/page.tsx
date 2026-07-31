import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ProductForm from '@/components/admin/products/ProductForm'

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  
  // Obtener el producto con sus imágenes
  const { data: product, error } = await supabase
    .from('products')
    .select(`
      *,
      images:product_images (
        id,
        image_url,
        is_primary,
        display_order
      )
    `)
    .eq('id', id)
    .single()

  if (error || !product) {
    notFound()
  }

  // Obtener categorías para el select
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name')
    .eq('is_active', true)
    .order('name')

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Editar Producto</h1>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <ProductForm 
          product={product} 
          categories={categories || []} 
        />
      </div>
    </div>
  )
}