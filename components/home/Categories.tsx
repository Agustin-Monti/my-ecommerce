import { createClient } from '@/lib/supabase/server'
import CategoriesGrid from './categories-grid'

export default async function Categories() {
  const supabase = await createClient()
  
  const { data: categories, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true })
  
  if (error) {
    console.error('Error loading categories:', error)
    return null
  }

  if (!categories || categories.length === 0) {
    return null
  }

  return <CategoriesGrid categories={categories} />
}