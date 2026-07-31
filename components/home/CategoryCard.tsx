'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

interface Category {
  id: string
  name: string
  slug: string
  image_url: string
  product_count: number
  is_featured: boolean
  display_order: number
}

interface CategoryCardProps {
  category: Category
  variant?: 'default' | 'featured' | 'compact'
}

export default function CategoryCard({ 
  category,
  variant = 'default'
}: CategoryCardProps) {
  
  const { name, slug, image_url, product_count, is_featured } = category

  const getCardStyles = () => {
    switch(variant) {
      case 'featured':
        return {
          container: 'aspect-[3/1]',
          title: 'text-lg',
          padding: 'p-3',
          overlay: 'bg-gradient-to-t from-black/80 via-black/30 to-transparent'
        }
      case 'compact':
        return {
          container: 'aspect-[4/3]',
          title: 'text-sm',
          padding: 'p-2',
          overlay: 'bg-gradient-to-t from-black/70 via-black/20 to-transparent'
        }
      default:
        return {
          container: 'aspect-[4/3]',
          title: 'text-sm',
          padding: 'p-2',
          overlay: 'bg-gradient-to-t from-black/70 via-black/20 to-transparent'
        }
    }
  }

  const styles = getCardStyles()

  return (
    <Link
      href={`/category/${slug}`}
      className={`relative overflow-hidden rounded-lg group cursor-pointer ${styles.container}`}
    >
      <div className="relative w-full h-full">
        {/* Imagen con overflow hidden para que no se salga */}
        <div className="absolute inset-0 overflow-hidden rounded-lg">
          <Image
            src={image_url}
            alt={name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 25vw"
          />
        </div>
        
        {/* Overlay - ahora separado de la imagen */}
        <div className={`absolute inset-0 ${styles.overlay} rounded-lg`} />
        
        <div className={`absolute bottom-0 left-0 right-0 ${styles.padding} text-white z-10`}>
          {is_featured && (
            <span className="inline-block bg-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-full mb-1">
              Destacado
            </span>
          )}
          
          <h3 className={`font-bold mb-0.5 ${styles.title}`}>
            {name}
          </h3>
          
          <p className="text-[10px] text-gray-200 mb-1">
            {product_count} {product_count === 1 ? 'prod.' : 'prods.'}
          </p>
          
          <span className="inline-flex items-center text-[10px] font-medium text-white border-b border-white pb-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            Ver
            <ArrowRight className="w-2.5 h-2.5 ml-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}