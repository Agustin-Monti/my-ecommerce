'use client'

import { Mail, Phone, MapPin, Clock } from 'lucide-react'

const contactInfo = [
  {
    icon: Mail,
    title: 'Email',
    content: 'contacto@mateshop.com',
    subtitle: 'Respuesta en 24 hs',
    href: 'mailto:contacto@mateshop.com'
  },
  {
    icon: Phone,
    title: 'Teléfono / WhatsApp',
    content: '+54 11 1234-5678',
    subtitle: 'Lun a Vie de 9 a 18 hs',
    href: 'https://wa.me/541112345678'
  },
  {
    icon: MapPin,
    title: 'Ubicación',
    content: 'Buenos Aires, Argentina',
    subtitle: 'Enviamos a todo el país',
    href: 'https://maps.google.com'
  },
  {
    icon: Clock,
    title: 'Horario de atención',
    content: 'Lunes a Viernes',
    subtitle: '9:00 a 18:00 hs',
    href: null
  }
]

export default function ContactInfo() {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Información de contacto
      </h3>
      
      <div className="space-y-4">
        {contactInfo.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.title} className="flex gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Icon className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">{item.title}</h4>
                {item.href ? (
                  <a
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    {item.content}
                  </a>
                ) : (
                  <p className="text-gray-600">{item.content}</p>
                )}
                <p className="text-sm text-gray-500">{item.subtitle}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}