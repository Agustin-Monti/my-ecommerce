import ContactHero from '@/components/contact/ContactHero'
import ContactForm from '@/components/contact/ContactForm'
import ContactInfo from '@/components/contact/ContactInfo'
import SocialLinks from '@/components/contact/SocialLinks'
import MapLocation from '@/components/contact/MapLocation'

export default function ContactPage() {
  return (
    <main className="bg-gray-50">
      <ContactHero />
      
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Columna izquierda - Formulario */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Enviame un mensaje
            </h2>
            <p className="text-gray-600 mb-8">
              Completá el formulario y te responderé a la brevedad.
            </p>
            <ContactForm />
          </div>

          {/* Columna derecha - Info y redes */}
          <div className="space-y-8">
            <ContactInfo />
            <SocialLinks />
          </div>
        </div>

        {/* Mapa de ubicación (opcional) */}
        <div className="mt-16">
          <MapLocation />
        </div>
      </div>
    </main>
  )
}