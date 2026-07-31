import { createClient } from '@/lib/supabase/server'
import OffersHero from '@/components/offers/OffersHero'
import OffersGrid from '@/components/offers/OffersGrid'
import FlashSaleBanner from '@/components/offers/FlashSaleBanner'
import CategoryOffers from '@/components/offers/CategoryOffers'

export default async function OffersPage() {
  const supabase = await createClient()
  
  // Obtener estadísticas de ofertas
  const { count } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .gt('discount', 0)

  return (
    <main className="bg-gray-50 min-h-screen">
      <OffersHero />
      
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Banner de flash sale */}
        <FlashSaleBanner />
        
        {/* Grid principal de ofertas */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Todas las ofertas ({count})
            </h2>
            <p className="text-sm text-gray-500">
              Actualizado en tiempo real
            </p>
          </div>
          <OffersGrid />
        </div>

        {/* Ofertas por categorías */}
        <CategoryOffers />
      </div>
    </main>
  )
}