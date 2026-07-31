'use client'

export default function MapLocation() {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Nuestra ubicación
      </h3>
      
      <div className="aspect-video w-full rounded-lg overflow-hidden bg-gray-200">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d210146.68168734933!2d-58.57338320471177!3d-34.61574370849575!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bcca3b4ef90cbd%3A0xa0b3812e88e88e87!2sBuenos%20Aires%2C%20CABA!5e0!3m2!1ses!2sar!4v1710000000000!5m2!1ses!2sar"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Ubicación de MateShop"
          className="w-full h-full"
        />
      </div>
      
      <p className="text-sm text-gray-500 mt-3 text-center">
        Realizamos envíos a todo el país 🇦🇷
      </p>
    </div>
  )
}