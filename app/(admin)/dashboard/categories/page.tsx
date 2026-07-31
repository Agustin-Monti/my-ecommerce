import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, Edit, Eye, Star, Package, Hash, Calendar } from 'lucide-react'
import DeleteCategoryButton from '@/components/admin/categories/DeleteCategoryButton'

export default async function CategoriesPage() {
  const supabase = await createClient()
  
  const { data: categories } = await supabase
    .from('categories')
    .select(`
      *,
      products:products(count)
    `)
    .order('display_order', { ascending: true })

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categorías</h1>
          <p className="text-sm text-gray-500 mt-1">Gestioná las categorías de productos</p>
        </div>
        <Link
          href="/dashboard/categories/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Nueva categoría
        </Link>
      </div>

      {/* Grid de categorías - 2 columnas compactas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {categories?.map((category) => {
          const productCount = category.products?.[0]?.count || 0
          
          return (
            <div
              key={category.id}
              className="group bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200"
            >
              <div className="flex">
                {/* Imagen - más pequeña */}
                <div className="relative w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 flex-shrink-0 overflow-hidden">
                  {category.image_url ? (
                    <img
                      src={category.image_url}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-6 h-6 text-gray-300" />
                    </div>
                  )}
                  {!category.is_active && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="bg-white/90 text-gray-800 text-[9px] font-medium px-1.5 py-0.5 rounded-full">
                        Inactivo
                      </span>
                    </div>
                  )}
                </div>

                {/* Contenido */}
                <div className="flex-1 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-sm font-semibold text-gray-900 truncate">
                          {category.name}
                        </h3>
                        {category.is_featured && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded-full">
                            <Star className="w-2.5 h-2.5 fill-current" />
                            Destacada
                          </span>
                        )}
                        {category.is_active && !category.is_featured && (
                          <span className="text-[9px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">
                            Activa
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-400 font-mono mt-0.5 truncate">
                        {category.slug}
                      </p>
                    </div>
                    
                    {/* Acciones */}
                    <div className="flex items-center gap-0.5">
                      <Link
                        href={`/category/${category.slug}`}
                        target="_blank"
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        title="Ver en tienda"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/dashboard/categories/${category.id}`}
                        className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-md transition-colors"
                        title="Editar"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                      <DeleteCategoryButton 
                        id={category.id} 
                        productCount={productCount}
                      />
                    </div>
                  </div>

                  {/* Descripción */}
                  {category.description && (
                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-1">
                      {category.description}
                    </p>
                  )}

                  {/* Métricas */}
                  <div className="flex flex-wrap items-center gap-3 mt-2 pt-1.5 border-t border-gray-100">
                    <div className="flex items-center gap-1">
                      <Hash className="w-3 h-3 text-gray-400" />
                      <span className="text-[10px] text-gray-500">Orden: {category.display_order}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Package className="w-3 h-3 text-gray-400" />
                      <span className="text-[10px] text-gray-500">{productCount} prod.</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-gray-400" />
                      <span className="text-[10px] text-gray-500">ID: {category.id.slice(0, 6)}...</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Mensaje si no hay categorías */}
      {(!categories || categories.length === 0) && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <div className="text-6xl mb-4">🏷️</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No hay categorías
          </h3>
          <p className="text-gray-500 mb-6">
            Comenzá creando tu primera categoría
          </p>
          <Link
            href="/dashboard/categories/new"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            Crear categoría
          </Link>
        </div>
      )}
    </div>
  )
}