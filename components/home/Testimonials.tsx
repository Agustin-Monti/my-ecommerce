'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'

const testimonials = [
  {
    id: 1,
    name: 'Carlos Rodríguez',
    role: 'Cliente frecuente',
    image: '/images/testimonials/user1.jpg', // Fotos reales de clientes
    rating: 5,
    text: 'El termo Stanley que compré es increíble. Mantiene el calor por más de 24 horas y la calidad es insuperable. Además, el envío llegó antes de lo esperado.',
    product: 'Termo Stanley Verde 1L',
    date: 'Hace 2 días'
  },
  {
    id: 2,
    name: 'María González',
    role: 'Matera profesional',
    image: '/images/testimonials/user1.jpg',
    rating: 5,
    text: 'La matera de cuero es una obra de arte. Espaciosa, resistente y con un diseño espectacular. Mis amigos siempre preguntan dónde la compré.',
    product: 'Matera de Cuero Vintage',
    date: 'Hace 1 semana'
  },
  {
    id: 3,
    name: 'Javier Méndez',
    role: 'Coleccionista de mates',
    image: '/images/testimonials/user1.jpg',
    rating: 5,
    text: 'El mate imperial es perfecto. La virola de alpaca brilla increíble y el curado fue muy fácil. Ya compré 3 para regalar.',
    product: 'Mate Imperial Camionero',
    date: 'Hace 3 días'
  },
  {
    id: 4,
    name: 'Laura Fernández',
    role: 'Emprendedora',
    image: '/images/testimonials/user1.jpg',
    rating: 4,
    text: 'Compré un kit completo para mi oficina y todos quieren uno. La atención al cliente es excelente y los productos son de primera calidad.',
    product: 'Set Matero Completo',
    date: 'Hace 5 días'
  },
  {
    id: 5,
    name: 'Pedro Sánchez',
    role: 'Viajero',
    image: '/images/testimonials/user1.jpg',
    rating: 5,
    text: 'Llevo mi termo Lumilagro a todos lados. Es liviano, no pierde temperatura y el pico cebador es súper práctico. ¡100% recomendado!',
    product: 'Termo Lumilagro Acero 1L',
    date: 'Hace 1 semana'
  }
]

export default function Testimonials() {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { 
      loop: true,
      align: 'start',
      skipSnaps: false,
      dragFree: false
    },
    [Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true })]
  )

  const scrollPrev = () => emblaApi?.scrollPrev()
  const scrollNext = () => emblaApi?.scrollNext()

  return (
    <section className="py-20 bg-gradient-to-b from-gray-50 to-white overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Encabezado */}
        <div className="text-center mb-12">
          <span className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
            Clientes Felices
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-4">
            Lo que dicen nuestros <span className="text-blue-600">clientes</span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Más de 5,000 clientes ya confían en nosotros para sus momentos mate
          </p>
        </div>

        {/* Estadísticas de confianza */}
        <div className="flex flex-wrap justify-center gap-8 mb-12">
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-900">5,000+</div>
            <div className="text-sm text-gray-500">Clientes satisfechos</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-900">4.9</div>
            <div className="text-sm text-gray-500">Calificación promedio</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-900">98%</div>
            <div className="text-sm text-gray-500">Recomendarían la tienda</div>
          </div>
        </div>

        {/* Carrusel de testimonios */}
        <div className="relative">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex gap-6">
              {testimonials.map((testimonial) => (
                <div
                  key={testimonial.id}
                  className="flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.33%] min-w-0"
                >
                  <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6 h-full flex flex-col border border-gray-100">
                    {/* Header con foto y rating */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                          {testimonial.image ? (
                            <Image
                              src={testimonial.image}
                              alt={testimonial.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold">
                              {testimonial.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                          <p className="text-xs text-gray-500">{testimonial.role}</p>
                        </div>
                      </div>
                      <Quote className="w-8 h-8 text-blue-100" />
                    </div>

                    {/* Rating con estrellas */}
                    <div className="flex gap-1 mb-3">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < testimonial.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>

                    {/* Texto del testimonio */}
                    <p className="text-gray-700 mb-4 flex-1 italic">
                      "{testimonial.text}"
                    </p>

                    {/* Producto comprado */}
                    <div className="text-sm text-blue-600 font-medium mb-2">
                      Producto: {testimonial.product}
                    </div>

                    {/* Fecha */}
                    <div className="text-xs text-gray-400">
                      {testimonial.date}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Botones de navegación */}
          <button
            onClick={scrollPrev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 bg-white p-3 rounded-full shadow-lg hover:shadow-xl transition-shadow border border-gray-200"
            aria-label="Anterior"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={scrollNext}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-white p-3 rounded-full shadow-lg hover:shadow-xl transition-shadow border border-gray-200"
            aria-label="Siguiente"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Badge de Google Reviews (opcional) */}
        <div className="flex items-center justify-center gap-2 mt-8 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          </span>
          <span>4.9 · 1,234 reseñas en Google</span>
        </div>
      </div>
    </section>
  )
}