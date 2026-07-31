import { createClient } from '@/lib/supabase/server'
import ProductsClient from '@/components/products/ProductsClient'

export default async function ProductsPage() {
  const supabase = await createClient()
  
  const { data: categoriesData } = await supabase
    .from('categories')
    .select('name, slug, id')
    .eq('is_active', true)
    .order('display_order')
  
  const categories = categoriesData?.map(c => c.name) || []
  const categoriesWithIds = categoriesData || []
  
  return (
    <div>
      <ProductsClient 
        categories={categories} 
        categoriesWithIds={categoriesWithIds}
      />
    </div>
  )
}