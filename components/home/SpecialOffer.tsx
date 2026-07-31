'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Clock, Zap, Truck } from 'lucide-react'
import { Product } from '@/types'

export default function SpecialOffer() {
  const [offerProduct, setOfferProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })

  const supabase = createClient()

  // Cargar el producto en oferta
  useEffect(() => {
    loadWeeklyOffer()
  }, [])

  const loadWeeklyOffer = async () => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        categories:category_id (
          name,
          slug
        )
      `)
      .eq('is_weekly_offer', true)
      .eq('is_active', true)
      .single()

    if (!error && data) {
      setOfferProduct(data)
    }
    setLoading(false)
  }

  // Calcular tiempo restante con DÍAS, HORAS y MINUTOS
  useEffect(() => {
    const expiresAt = offerProduct?.weekly_offer_expires_at
    
    if (!expiresAt) return

    const calculateTimeLeft = () => {
      const now = new Date()
      const expiration = new Date(expiresAt)
      const difference = expiration.getTime() - now.getTime()
      
      if (difference <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0 }
      }
      
      // Calcular días, horas, minutos, segundos
      const days = Math.floor(difference / (1000 * 60 * 60 * 24))
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((difference % (1000 * 60)) / 1000)
      
      return { days, hours, minutes, seconds }
    }

    setTimeLeft(calculateTimeLeft())

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft())
    }, 1000)

    return () => clearInterval(timer)
  }, [offerProduct])

  const formatNumber = (num: number) => num.toString().padStart(2, '0')

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl overflow-hidden shadow-2xl h-64 animate-pulse">
        <div className="h-full bg-gray-700"></div>
      </div>
    )
  }

  if (!offerProduct) return null

  // Calcular descuento
  const hasDiscount = offerProduct.original_price != null && 
                      Number(offerProduct.original_price) > Number(offerProduct.price)
  const discountPercentage = hasDiscount 
    ? Math.round(((Number(offerProduct.original_price) - Number(offerProduct.price)) / Number(offerProduct.original_price)) * 100)
    : 0

  return (
    <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl overflow-hidden shadow-2xl">
      <div className="grid md:grid-cols-2 gap-6">
        {/* ============================================ */}
        {/* OPCIÓN 1: Imagen con object-contain y fondo oscuro */}
        {/* ============================================ */}
        <div className="relative h-64 md:h-full min-h-[350px] w-full bg-gray-900">
          {/* Fondo sutil con patrón de puntos (opcional) */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
              backgroundSize: '40px 40px'
            }} />
          </div>
          
          {/* Contenedor de la imagen con flex para centrar */}
          <div className="relative w-full h-full flex items-center justify-center p-6">
            <Image
              src={offerProduct.image_urls?.[0] || '/placeholder.jpg'}
              alt={offerProduct.name}
              fill
              className="object-contain" // object-contain asegura que se vea COMPLETA
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          </div>
          
          {/* Badge de descuento - con z-index alto para estar sobre la imagen */}
          {hasDiscount && (
            <div className="absolute top-4 left-4 bg-red-500 text-white font-bold px-4 py-2 rounded-full z-20 shadow-lg">
              -{discountPercentage}% OFF
            </div>
          )}
        </div>

        {/* Contenido de la oferta */}
        <div className="p-6 md:p-8 flex flex-col justify-center">
          {/* Etiqueta "Oferta de la Semana" */}
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-5 h-5 text-yellow-400" />
            <span className="text-yellow-400 font-semibold uppercase tracking-wider text-sm">
              Oferta de la Semana
            </span>
          </div>

          {/* Título */}
          <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
            {offerProduct.name}
          </h3>

          {/* Categoría */}
          <p className="text-gray-300 mb-4">
            {offerProduct.categories?.name}
          </p>

          {/* Precios */}
          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-3xl font-bold text-white">
              ${Number(offerProduct.price).toLocaleString('es-AR')}
            </span>
            {hasDiscount && (
              <span className="text-lg text-gray-400 line-through">
                ${Number(offerProduct.original_price!).toLocaleString('es-AR')}
              </span>
            )}
          </div>

          {/* Temporizador con DÍAS, HORAS, MINUTOS */}
          {offerProduct.weekly_offer_expires_at && (
            <div className="mb-6">
              <div className="flex items-center gap-2 text-gray-300 mb-2">
                <Clock className="w-4 h-4" />
                <span className="text-sm">Oferta termina en:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {/* Días (solo si hay) */}
                {timeLeft.days > 0 && (
                  <div className="bg-gray-700 rounded-lg p-2 text-center min-w-[70px]">
                    <span className="text-2xl font-bold text-white block">
                      {formatNumber(timeLeft.days)}
                    </span>
                    <span className="text-xs text-gray-400">
                      {timeLeft.days === 1 ? 'Día' : 'Días'}
                    </span>
                  </div>
                )}
                {/* Horas */}
                <div className="bg-gray-700 rounded-lg p-2 text-center min-w-[70px]">
                  <span className="text-2xl font-bold text-white block">
                    {formatNumber(timeLeft.hours)}
                  </span>
                  <span className="text-xs text-gray-400">
                    {timeLeft.hours === 1 ? 'Hora' : 'Horas'}
                  </span>
                </div>
                {/* Minutos */}
                <div className="bg-gray-700 rounded-lg p-2 text-center min-w-[70px]">
                  <span className="text-2xl font-bold text-white block">
                    {formatNumber(timeLeft.minutes)}
                  </span>
                  <span className="text-xs text-gray-400">
                    {timeLeft.minutes === 1 ? 'Minuto' : 'Minutos'}
                  </span>
                </div>
                {/* Segundos */}
                <div className="bg-gray-700 rounded-lg p-2 text-center min-w-[70px]">
                  <span className="text-2xl font-bold text-white block">
                    {formatNumber(timeLeft.seconds)}
                  </span>
                  <span className="text-xs text-gray-400">
                    {timeLeft.seconds === 1 ? 'Segundo' : 'Segundos'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Envío gratis */}
          <div className="flex items-center gap-2 text-green-400 mb-4">
            <Truck className="w-4 h-4" />
            <span className="text-sm">Envío gratis en este producto</span>
          </div>

          {/* Botón CTA */}
          <Link
            href={`/products/${offerProduct.id}`}
            className="inline-flex items-center justify-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold py-3 px-6 rounded-lg transition-colors w-full md:w-auto"
          >
            Aprovechar oferta
            <Zap className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}