'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Zap, Clock, Package, ArrowRight } from 'lucide-react'

interface FlashSale {
  id: string
  name: string
  discount: number
  stock_quantity: number
  weekly_offer_expires_at: string
}

export default function FlashSaleBanner() {
  const [flashSales, setFlashSales] = useState<FlashSale[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState('')

  useEffect(() => {
    loadFlashSales()
  }, [])

  useEffect(() => {
    if (flashSales.length > 0) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % flashSales.length)
      }, 5000)
      return () => clearInterval(timer)
    }
  }, [flashSales])

  useEffect(() => {
    if (flashSales.length === 0) return

    const updateTimer = () => {
      const sale = flashSales[currentIndex]
      if (!sale?.weekly_offer_expires_at) return

      const now = new Date()
      const end = new Date(sale.weekly_offer_expires_at)
      const diff = end.getTime() - now.getTime()

      if (diff <= 0) {
        setTimeLeft('Expirada')
        return
      }

      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)

      setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`)
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [flashSales, currentIndex])

  const loadFlashSales = async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('products')
      .select('id, name, discount, stock_quantity, weekly_offer_expires_at')
      .eq('is_weekly_offer', true)
      .eq('is_active', true)
      .order('discount', { ascending: false })
      .limit(5)

    if (data) {
      setFlashSales(data)
    }
  }

  if (flashSales.length === 0) return null

  const currentSale = flashSales[currentIndex]

  return (
    <div className="mb-8 relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white">
      {/* Patrón de fondo */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="relative p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Info izquierda */}
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-full">
              <Zap className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-yellow-300 font-bold uppercase text-sm tracking-wider">
                  FLASH SALE
                </span>
                <span className="bg-white/20 text-xs px-2 py-0.5 rounded-full">
                  {currentIndex + 1}/{flashSales.length}
                </span>
              </div>
              <h3 className="text-xl md:text-2xl font-bold">
                {currentSale.name}
              </h3>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-2xl font-bold text-yellow-300">
                  -{currentSale.discount}%
                </span>
                <div className="flex items-center gap-1 text-sm">
                  <Package className="w-4 h-4" />
                  <span>Stock: {currentSale.stock_quantity}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Timer y CTA */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="bg-black/30 backdrop-blur-sm rounded-xl px-6 py-3">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-xs">Termina en:</span>
              </div>
              <div className="text-2xl font-mono font-bold">
                {timeLeft}
              </div>
            </div>
            
            <Link
              href={`/products/${currentSale.id}`}
              className="bg-white text-purple-600 hover:bg-gray-100 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              Aprovechar
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Indicadores de slide */}
        {flashSales.length > 1 && (
          <div className="flex justify-center gap-2 mt-4">
            {flashSales.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === currentIndex 
                    ? 'w-8 bg-white' 
                    : 'w-4 bg-white/50 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}