'use client'

import CategoryCard from './CategoryCard'

interface Category {
  id: string
  name: string
  slug: string
  image_url: string
  product_count: number
  is_featured: boolean
  display_order: number
}

interface CategoriesGridProps {
  categories: Category[]
}

export default function CategoriesGrid({ categories }: CategoriesGridProps) {
  if (categories.length === 0) return null

  const featuredCategory = categories.find(cat => cat.is_featured)
  const otherCategories = categories.filter(cat => !cat.is_featured)

  return (
    <section className="py-4 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-3">
        {/* Título mínimo */}
        <div className="text-center mb-3">
          <h2 className="text-lg md:text-xl font-bold text-gray-900">
            Categorías
          </h2>
          <p className="text-gray-500 text-xs">
            Encontrá lo que buscás
          </p>
        </div>

        {/* Grid desktop - MUY COMPACTO */}
        <div className="hidden md:block">
          {featuredCategory ? (
            <div className="grid grid-cols-5 gap-1.5">
              {/* Termos ocupa 2 columnas */}
              <div className="col-span-2">
                <CategoryCard 
                  category={featuredCategory} 
                  variant="featured" 
                />
              </div>
              
              {/* Otras categorías */}
              <div className="col-span-3 grid grid-cols-2 gap-1.5">
                {otherCategories.map((category) => (
                  <CategoryCard 
                    key={category.id} 
                    category={category} 
                    variant="compact" 
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-1.5">
              {categories.map((category) => (
                <CategoryCard 
                  key={category.id} 
                  category={category} 
                  variant="compact" 
                />
              ))}
            </div>
          )}
        </div>

        {/* Grid móvil - compacto */}
        <div className="grid md:hidden grid-cols-1 gap-1.5">
          {categories.map((category) => (
            <CategoryCard 
              key={category.id} 
              category={category} 
              variant="compact" 
            />
          ))}
        </div>

        {/* Botón ver todas - mínimo */}
        {categories.length > 4 && (
          <div className="text-center mt-3">
            <a
              href="/categories"
              className="inline-flex items-center px-3 py-1.5 bg-gray-800 text-white text-xs rounded-md hover:bg-gray-700 transition-colors"
            >
              Ver todas
              <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        )}
      </div>
    </section>
  )
}