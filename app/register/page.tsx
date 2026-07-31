'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { RegisterFormData, registerSchema } from '@/types/auth'
import { createClient } from '@/lib/supabase/client'
import { Mail, Lock, User, UserPlus, Eye, EyeOff, Sparkles, Coffee, CheckCircle } from 'lucide-react'

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [acceptTerms, setAcceptTerms] = useState(false)
  
  const router = useRouter()
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    watch, // 👈 IMPORTAMOS WATCH
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterFormData) => {
    if (!acceptTerms) {
      setError('Debés aceptar los términos y condiciones para registrarte')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
          },
        },
      })

      if (error) {
        throw error
      }

      router.push('/login?message=Registro exitoso. Por favor inicia sesión.')
    } catch (error: any) {
      setError(error.message || 'Error al registrarse')
    } finally {
      setLoading(false)
    }
  }

  const passwordRequirements = [
    { regex: /.{6,}/, text: 'Mínimo 6 caracteres' },
    { regex: /[A-Z]/, text: 'Al menos una mayúscula' },
    { regex: /[0-9]/, text: 'Al menos un número' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 flex items-center justify-center p-4">
      {/* Contenedor principal */}
      <div className="max-w-6xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
        
        {/* Panel izquierdo - Imagen / Branding */}
        <div className="md:w-1/2 bg-gradient-to-br from-purple-600 to-pink-600 p-8 md:p-12 flex flex-col justify-between relative overflow-hidden">
          {/* Patrón de fondo */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
              backgroundSize: '40px 40px'
            }} />
          </div>

          {/* Contenido del panel izquierdo */}
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-white/20 p-3 rounded-xl">
                <Coffee className="w-8 h-8 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">MateShop</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
              ¡Unite a la comunidad!
            </h1>
            
            <p className="text-purple-100 text-lg mb-8">
              Creá tu cuenta y empezá a disfrutar de los mejores productos para tu mate.
            </p>

            {/* Beneficios */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <Sparkles className="w-5 h-5 text-yellow-300" />
                </div>
                <span className="text-white">10% de descuento en tu primera compra</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <Mail className="w-5 h-5 text-blue-200" />
                </div>
                <span className="text-white">Recibí ofertas exclusivas</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <User className="w-5 h-5 text-green-200" />
                </div>
                <span className="text-white">Accedé a tu historial de compras</span>
              </div>
            </div>
          </div>
        </div>

        {/* Panel derecho - Formulario de registro */}
        <div className="md:w-1/2 p-8 md:p-12">
          <div className="max-w-md mx-auto w-full">
            {/* Header móvil (solo visible en mobile) */}
            <div className="md:hidden text-center mb-8">
              <div className="inline-flex bg-purple-100 p-3 rounded-xl mb-4">
                <Coffee className="w-8 h-8 text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">MateShop</h2>
            </div>

            {/* Título del formulario */}
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Crear cuenta
            </h2>
            <p className="text-gray-600 mb-8">
              Completá tus datos para registrarte
            </p>

            <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
              {/* Mensaje de error */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                  <div className="w-1 h-8 bg-red-500 rounded-full" />
                  {error}
                </div>
              )}

              {/* Campo Nombre Completo */}
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre Completo
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-600 group-focus-within:text-purple-500 transition-colors" />
                  </div>
                  <input
                    {...register('fullName')}
                    type="text"
                    className="text-gray-600 block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="Juan Pérez"
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <span className="w-1 h-1 bg-red-600 rounded-full" />
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              {/* Campo Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-600 group-focus-within:text-purple-500 transition-colors" />
                  </div>
                  <input
                    {...register('email')}
                    type="email"
                    autoComplete="email"
                    className="text-gray-600 block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="tu@email.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <span className="w-1 h-1 bg-red-600 rounded-full" />
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Campo Contraseña */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Contraseña
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-600 group-focus-within:text-purple-500 transition-colors" />
                  </div>
                  <input
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    className="text-gray-600 block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-600 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <span className="w-1 h-1 bg-red-600 rounded-full" />
                    {errors.password.message}
                  </p>
                )}

                {/* Requisitos de contraseña */}
                <div className="mt-3 space-y-2">
                  {passwordRequirements.map((req, index) => {
                    const password = watch('password') || ''
                    const isValid = req.regex.test(password)
                    return (
                      <div key={index} className="flex items-center gap-2 text-xs">
                        <CheckCircle className={`w-3 h-3 ${isValid ? 'text-green-500' : 'text-gray-600'}`} />
                        <span className={isValid ? 'text-green-600' : 'text-gray-500'}>{req.text}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Campo Confirmar Contraseña */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirmar Contraseña
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-600 group-focus-within:text-purple-500 transition-colors" />
                  </div>
                  <input
                    {...register('confirmPassword')}
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="text-gray-600 block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-600 hover:text-gray-600 transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <span className="w-1 h-1 bg-red-600 rounded-full" />
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* Términos y condiciones */}
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="terms"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                />
                <label htmlFor="terms" className="text-sm text-gray-600">
                  Acepto los{' '}
                  <Link href="/terminos" className="text-purple-600 hover:text-purple-700 hover:underline font-medium">
                    Términos y Condiciones
                  </Link>{' '}
                  y la{' '}
                  <Link href="/privacidad" className="text-purple-600 hover:text-purple-700 hover:underline font-medium">
                    Política de Privacidad
                  </Link>
                </label>
              </div>

              {/* Botón de registro */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 group"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Creando cuenta...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    <span>Crear cuenta</span>
                  </>
                )}
              </button>

              {/* Separador */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500">¿Ya tenés cuenta?</span>
                </div>
              </div>

              {/* Link de login */}
              <Link
                href="/login"
                className="block w-full text-center py-3 px-4 border-2 border-gray-300 rounded-xl font-semibold text-gray-700 hover:border-purple-600 hover:text-purple-600 hover:bg-purple-50 transition-all"
              >
                Iniciar sesión
              </Link>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}