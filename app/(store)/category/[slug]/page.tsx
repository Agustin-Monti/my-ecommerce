import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ProductCard from '@/components/products/ProductCard'
import { Metadata } from 'next'
import CategoryClient from '@/components/category/CategoryClient'

// Generar metadata dinámica para SEO
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  
  const { data: category } = await supabase
    .from('categories')
    .select('name, description')
    .eq('slug', slug)
    .single()

  if (!category) {
    return {
      title: 'Categoría no encontrada',
    }
  }

  return {
    title: `${category.name} | MateShop`,
    description: category.description || `Explorá nuestros productos de ${category.name}`,
  }
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  
  const supabase = await createClient()
  
  // Obtener información de la categoría
  const { data: category, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .single()
  
  if (error || !category) {
    notFound()
  }

  // Obtener productos de esta categoría
  const { data: products } = await supabase
    .from('products')
    .select(`
      *,
      categories:category_id (
        id,
        name,
        slug
      ),
      images:product_images (
        id,
        image_url,
        is_primary,
        display_order
      )
    `)
    .eq('category_id', category.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero moderno sin imagen */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
              {category.name}
            </h1>
            {category.description && (
              <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
                {category.description}
              </p>
            )}
            <div className="flex items-center justify-center gap-2 mt-6">
              <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm">
                📦 {products?.length || 0} productos disponibles
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido con filtros y productos */}
      <div className="container mx-auto px-4 py-8">
        <CategoryClient 
          initialProducts={products || []} 
          categoryName={category.name}
          categoryId={category.id}
        />
      </div>
    </div>
  )
}