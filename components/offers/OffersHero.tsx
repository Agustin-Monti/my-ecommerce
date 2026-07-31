'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Clock, Tag, Zap, TrendingDown } from 'lucide-react'

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

interface OfferStats {
  maxDiscount: number
  totalOffers: number
  flashSales: number
  endingSoon: number
}

export default function OffersHero() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 3,
    hours: 23,
    minutes: 45,
    seconds: 12
  })
  const [stats, setStats] = useState<OfferStats>({
    maxDiscount: 0,
    totalOffers: 0,
    flashSales: 0,
    endingSoon: 0
  })
  const [nextExpiring, setNextExpiring] = useState<string>('')

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    const supabase = createClient()
    
    // Obtener estadísticas de ofertas
    const { data: products } = await supabase
      .from('products')
      .select('discount, is_weekly_offer, weekly_offer_expires_at')
      .gt('discount', 0)

    if (products) {
      const maxDiscount = Math.max(...products.map(p => p.discount || 0))
      const flashSales = products.filter(p => p.is_weekly_offer).length
      const endingSoon = products.filter(p => {
        if (!p.weekly_offer_expires_at) return false
        const expiresAt = new Date(p.weekly_offer_expires_at)
        const now = new Date()
        const diffHours = (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60)
        return diffHours < 24 && diffHours > 0
      }).length

      setStats({
        maxDiscount,
        totalOffers: products.length,
        flashSales,
        endingSoon
      })

      // Encontrar la próxima oferta en expirar
      const expiringSoon = products
        .filter(p => p.weekly_offer_expires_at)
        .sort((a, b) => 
          new Date(a.weekly_offer_expires_at!).getTime() - 
          new Date(b.weekly_offer_expires_at!).getTime()
        )[0]

      if (expiringSoon?.weekly_offer_expires_at) {
        const date = new Date(expiringSoon.weekly_offer_expires_at)
        setNextExpiring(date.toLocaleDateString('es-AR', {
          day: 'numeric',
          month: 'long',
          hour: '2-digit',
          minute: '2-digit'
        }))
      }
    }
  }

  // Countdown para la oferta más próxima
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 }
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 }
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 }
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 }
        }
        return prev
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const formatNumber = (num: number) => num.toString().padStart(2, '0')

  return (
    <div className="bg-gradient-to-r from-red-600 via-red-500 to-orange-500 text-white">
      <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          {/* Columna izquierda - Texto */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <TrendingDown className="w-6 h-6 text-yellow-300" />
              <span className="text-yellow-300 font-semibold uppercase tracking-wider text-sm">
                OFERTAS IMPERDIBLES
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
              ¡Hasta <span className="text-yellow-300">{stats.maxDiscount}% OFF</span>!
            </h1>
            
            <p className="text-xl text-red-100 mb-8">
              Aprovechá descuentos exclusivos en productos seleccionados por tiempo limitado
            </p>
            
            {/* Estadísticas en cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                <div className="text-2xl font-bold">{stats.totalOffers}</div>
                <div className="text-xs text-red-200">Productos en oferta</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                <div className="text-2xl font-bold">{stats.maxDiscount}%</div>
                <div className="text-xs text-red-200">Máximo descuento</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                <div className="text-2xl font-bold">{stats.flashSales}</div>
                <div className="text-xs text-red-200">Ofertas relámpago</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                <div className="text-2xl font-bold">{stats.endingSoon}</div>
                <div className="text-xs text-red-200">Por terminar</div>
              </div>
            </div>

            {nextExpiring && (
              <p className="text-sm text-red-200">
                ⏰ Próxima oferta termina: {nextExpiring}
              </p>
            )}
          </div>

          {/* Columna derecha - Countdown */}
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-white/20">
            <div className="flex items-center gap-2 mb-6">
              <Clock className="w-5 h-5 text-yellow-300" />
              <span className="font-medium text-lg">Las mejores ofertas terminan en:</span>
            </div>
            
            <div className="grid grid-cols-4 gap-3">
              <div className="text-center">
                <div className="bg-white/20 rounded-xl p-4">
                  <span className="text-3xl md:text-4xl font-bold block">
                    {formatNumber(timeLeft.days)}
                  </span>
                  <span className="text-xs text-red-200">Días</span>
                </div>
              </div>
              <div className="text-center">
                <div className="bg-white/20 rounded-xl p-4">
                  <span className="text-3xl md:text-4xl font-bold block">
                    {formatNumber(timeLeft.hours)}
                  </span>
                  <span className="text-xs text-red-200">Horas</span>
                </div>
              </div>
              <div className="text-center">
                <div className="bg-white/20 rounded-xl p-4">
                  <span className="text-3xl md:text-4xl font-bold block">
                    {formatNumber(timeLeft.minutes)}
                  </span>
                  <span className="text-xs text-red-200">Minutos</span>
                </div>
              </div>
              <div className="text-center">
                <div className="bg-white/20 rounded-xl p-4">
                  <span className="text-3xl md:text-4xl font-bold block">
                    {formatNumber(timeLeft.seconds)}
                  </span>
                  <span className="text-xs text-red-200">Segundos</span>
                </div>
              </div>
            </div>

            {/* Barra de progreso decorativa */}
            <div className="mt-6 h-2 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-yellow-400 rounded-full"
                style={{ width: '75%' }}
              />
            </div>
            <p className="text-xs text-red-200 mt-3 text-center">
              ⚡ 75% de las ofertas están siendo vistas ahora
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}