'use client'

import { useState } from 'react'
import { Mail, Send, Sparkles, Gift, Check, Loader2 } from 'lucide-react'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [interests, setInterests] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const interestOptions = ['Termos', 'Mates', 'Materas', 'Accesorios']

  const toggleInterest = (interest: string) => {
    setInterests(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    try {
      // 👇 LLAMADA REAL A LA API
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          name: name || null,
          interests: interests
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error al suscribirse')
      }

      // Si todo salió bien, mostramos el mensaje de éxito
      setSubmitted(true)
      
      

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al suscribirse')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <section className="py-16 bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
              <Check className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold mb-2">¡Gracias por suscribirte!</h3>
            <p className="text-blue-100 mb-4">
              Hemos enviado un 10% de descuento a <strong>{email}</strong>
            </p>
            <p className="text-sm text-blue-100 mb-6">
              Revisá tu bandeja de entrada (y la carpeta de spam).
            </p>
            <button
              onClick={() => {
                setSubmitted(false)
                setEmail('')
                setName('')
                setInterests([])
              }}
              className="bg-white text-blue-600 px-6 py-2 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              Suscribir otro email
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* Columna izquierda - Texto */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                <span className="text-yellow-400 font-semibold uppercase tracking-wider text-sm">
                  Oferta Exclusiva
                </span>
              </div>
              <h3 className="text-3xl md:text-4xl font-bold mb-4">
                ¿Querés <span className="text-yellow-400">10% OFF</span> en tu primera compra?
              </h3>
              <p className="text-gray-300 mb-6">
                Suscribite a nuestro newsletter y recibí:
              </p>
              
              {/* Beneficios en grid */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="flex items-center gap-2">
                  <div className="bg-green-500/20 p-1 rounded-full">
                    <Gift className="w-4 h-4 text-green-400" />
                  </div>
                  <span className="text-sm text-gray-300">10% de descuento</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="bg-blue-500/20 p-1 rounded-full">
                    <Mail className="w-4 h-4 text-blue-400" />
                  </div>
                  <span className="text-sm text-gray-300">Ofertas exclusivas</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="bg-purple-500/20 p-1 rounded-full">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                  </div>
                  <span className="text-sm text-gray-300">Novedades primero</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="bg-orange-500/20 p-1 rounded-full">
                    <Gift className="w-4 h-4 text-orange-400" />
                  </div>
                  <span className="text-sm text-gray-300">Sorteos mensuales</span>
                </div>
              </div>
            </div>

            {/* Columna derecha - Formulario */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              {/* Mostrar error si existe */}
              {error && (
                <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg mb-4 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Campo de nombre (opcional) */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium mb-2">
                    Nombre (opcional)
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre"
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                </div>

                {/* Campo de email (obligatorio) */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-2">
                    Email <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@email.com"
                      required
                      className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    />
                  </div>
                </div>

                {/* Selector de intereses (opcional) */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    ¿Qué te interesa? (opcional)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {interestOptions.map((item) => (
                      <label key={item} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={interests.includes(item)}
                          onChange={() => toggleInterest(item)}
                          className="rounded bg-white/10 border-white/20 text-yellow-400 focus:ring-yellow-400"
                        />
                        <span className="text-sm text-gray-300">{item}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Botón de envío */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Procesando...
                    </>
                  ) : (
                    <>
                      Obtener 10% OFF
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-xs text-gray-400 text-center">
                  Al suscribirte, aceptas recibir ofertas y novedades. 
                  Podés darte de baja en cualquier momento.
                </p>
              </form>
            </div>
          </div>

          {/* Contador de suscriptores (prueba social) */}
          <div className="flex items-center justify-center gap-2 mt-8 text-sm text-gray-400 border-t border-white/10 pt-6">
            <div className="flex -space-x-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 border-2 border-gray-800"
                />
              ))}
            </div>
            <span>+500 personas ya se unieron</span>
          </div>
        </div>
      </div>
    </section>
  )
}