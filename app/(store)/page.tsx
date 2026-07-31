import Hero from '@/components/home/Hero'
import Categories from '@/components/home/Categories'
import FeaturedProducts from '@/components/home/FeaturedProducts'
import SpecialOffer from '@/components/home/SpecialOffer'
import Benefits from '@/components/home/Benefits'
import Testimonials from '@/components/home/Testimonials'
import Newsletter from '@/components/home/Newsletter'

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Categories />
      <FeaturedProducts />
      
      {/* Separador visual */}
      <div className="container mx-auto px-4">
        <div className="my-8 border-t border-gray-200"></div>
      </div>
      
      {/* Oferta especial + Beneficios */}
      <section className="py-8 bg-gradient-to-b from-white to-gray-50">
        <div className="container mx-auto px-4">
          <SpecialOffer />
          
          {/* Espacio entre oferta y beneficios */}
          <div className="mt-12">
            <h3 className="text-xl font-semibold text-gray-900 mb-6 text-center">
              ¿Por qué comprar en MateShop?
            </h3>
            <Benefits />
          </div>
        </div>
      </section>
      
      {/* Más separación para próximas secciones */}
      <div className="container mx-auto px-4">
        <div className="my-8 border-t border-gray-200"></div>
      </div>


      <Testimonials />
      <Newsletter />
    </main>
  )
}