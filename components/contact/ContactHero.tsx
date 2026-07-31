'use client'

import { Mail, MessageCircle } from 'lucide-react'

export default function ContactHero() {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
      <div className="max-w-7xl mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Hablemos sobre mates 🧉
          </h1>
          <p className="text-xl text-blue-100 mb-8">
            ¿Tenés preguntas, sugerencias o querés consultar por un producto?
            Estoy acá para ayudarte.
          </p>
          <div className="flex flex-wrap gap-4">
            <a
              href="mailto:contacto@mateshop.com"
              className="inline-flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              <Mail className="w-5 h-5" />
              contacto@mateshop.com
            </a>
            <a
              href="https://wa.me/541112345678"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-600 transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Escribime por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}