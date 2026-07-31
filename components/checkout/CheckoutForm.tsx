'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { User, Mail, Phone, MapPin, Home, Building2, Package, Truck } from 'lucide-react'
import { checkoutSchema, CheckoutFormData } from '@/lib/validations/checkout'
import { useUser } from '@/hooks/useUser'
import { createClient } from '@/lib/supabase/client'

interface CheckoutFormProps {
  onSubmit?: (data: CheckoutFormData) => void
}

export default function CheckoutForm({ onSubmit }: CheckoutFormProps) {
  const { profile, user } = useUser()
  const [isSaving, setIsSaving] = useState(false)
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      metodoEnvio: 'estandar',
      guardarInfo: false,
    }
  })

  const guardarInfo = watch('guardarInfo')

  // Cargar datos del perfil cuando esté disponible
  useEffect(() => {
    if (profile) {
      // Separar nombre completo en nombre y apellido
      const nombreParts = profile.full_name?.split(' ') || ['', '']
      const nombre = nombreParts[0] || ''
      const apellido = nombreParts.slice(1).join(' ') || ''

      setValue('nombre', nombre)
      setValue('apellido', apellido)
      setValue('email', profile.email || user?.email || '')
      setValue('telefono', profile.phone || '')
      setValue('calle', profile.address || '')
      setValue('ciudad', profile.city || '')
      setValue('provincia', profile.provincia || '')
      setValue('codigoPostal', profile.postal_code || '')
    }
  }, [profile, user, setValue])

  const saveToProfile = async (data: CheckoutFormData) => {
    if (!user) return

    setIsSaving(true)
    try {
      // Verificar qué campos están vacíos en el perfil
      const updates: any = {}

      if (!profile?.full_name) {
        updates.full_name = `${data.nombre} ${data.apellido}`
      }
      if (!profile?.phone) {
        updates.phone = data.telefono
      }
      if (!profile?.address) {
        updates.address = data.calle
      }
      if (!profile?.city) {
        updates.city = data.ciudad
      }
      if (!profile?.provincia) {
        updates.provincia = data.provincia
      }
      if (!profile?.postal_code) {
        updates.postal_code = data.codigoPostal
      }

      // Solo actualizar si hay cambios
      if (Object.keys(updates).length > 0) {
        updates.updated_at = new Date().toISOString()

        const { error } = await supabase
          .from('profiles')
          .update(updates)
          .eq('id', user.id)

        if (error) throw error
        console.log('✅ Perfil actualizado con los datos del checkout')
      }
    } catch (error) {
      console.error('❌ Error al guardar en perfil:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const onFormSubmit = async (data: CheckoutFormData) => {
    console.log('📦 Datos del formulario:', data)
    
    // Guardar en perfil si el checkbox está marcado
    if (data.guardarInfo) {
      await saveToProfile(data)
    }
    
    // Continuar con el onSubmit original
    if (onSubmit) {
      onSubmit(data)
    }
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {/* Información de contacto */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-blue-600" />
          Información de contacto
        </h2>
        
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre
              </label>
              <input
                type="text"
                {...register('nombre')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
                placeholder="Juan"
              />
              {errors.nombre && (
                <p className="mt-1 text-sm text-red-600">{errors.nombre.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Apellido
              </label>
              <input
                type="text"
                {...register('apellido')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
                placeholder="Pérez"
              />
              {errors.apellido && (
                <p className="mt-1 text-sm text-red-600">{errors.apellido.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                {...register('email')}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
                placeholder="tu@email.com"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Teléfono
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="tel"
                {...register('telefono')}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
                placeholder="11 1234-5678"
              />
            </div>
            {errors.telefono && (
              <p className="mt-1 text-sm text-red-600">{errors.telefono.message}</p>
            )}
          </div>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              {...register('guardarInfo')}
              className="rounded border-gray-300 text-blue-600"
            />
            <span className="text-sm text-gray-600">
              Guardar información para la próxima compra
            </span>
          </label>
        </div>
      </div>

      {/* Dirección de envío */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-blue-600" />
          Dirección de envío
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Calle y número
            </label>
            <div className="relative">
              <Home className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                {...register('calle')}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
                placeholder="Av. Corrientes 1234"
              />
            </div>
            {errors.calle && (
              <p className="mt-1 text-sm text-red-600">{errors.calle.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ciudad
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  {...register('ciudad')}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
                  placeholder="Buenos Aires"
                />
              </div>
              {errors.ciudad && (
                <p className="mt-1 text-sm text-red-600">{errors.ciudad.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Código Postal
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  {...register('codigoPostal')}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
                  placeholder="1000"
                />
              </div>
              {errors.codigoPostal && (
                <p className="mt-1 text-sm text-red-600">{errors.codigoPostal.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Provincia
            </label>
            <input
              type="text"
              {...register('provincia')}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
              placeholder="Buenos Aires"
            />
            {errors.provincia && (
              <p className="mt-1 text-sm text-red-600">{errors.provincia.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Instrucciones adicionales (opcional)
            </label>
            <textarea
              {...register('instrucciones')}
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
              placeholder="Ej: Dejar en portería, timbre no funciona, etc."
            />
          </div>
        </div>
      </div>

      {/* Método de envío */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Truck className="w-5 h-5 text-blue-600" />
          Método de envío
        </h2>
        
        <div className="space-y-3">
          <label className="flex items-center justify-between p-4 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-300 transition-colors">
            <div className="flex items-center gap-3">
              <input
                type="radio"
                value="estandar"
                {...register('metodoEnvio')}
                className="text-blue-600"
                defaultChecked
              />
              <div>
                <p className="font-medium text-gray-900">Envío estándar</p>
                <p className="text-sm text-gray-500">Entrega en 3-5 días hábiles</p>
              </div>
            </div>
            <span className="font-medium text-green-600">Gratis</span>
          </label>

          <label className="flex items-center justify-between p-4 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-300 transition-colors">
            <div className="flex items-center gap-3">
              <input
                type="radio"
                value="express"
                {...register('metodoEnvio')}
                className="text-blue-600"
              />
              <div>
                <p className="font-medium text-gray-900">Envío express</p>
                <p className="text-sm text-gray-500">Entrega en 24-48 horas</p>
              </div>
            </div>
            <span className="font-medium text-gray-900">$1.200</span>
          </label>
          {errors.metodoEnvio && (
            <p className="text-sm text-red-600">{errors.metodoEnvio.message}</p>
          )}
        </div>
      </div>

      {/* Botón de continuar - Diseño moderno */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || isSaving}
          className="
            bg-blue-600
            hover:bg-blue-700
            text-white
            font-semibold
            text-base
            py-4
            px-12
            rounded-xl
            transition-all
            duration-200
            flex
            items-center
            justify-center
            gap-3
            disabled:opacity-50
            disabled:cursor-not-allowed
            shadow-md
            hover:shadow-lg
            w-full
            sm:w-auto
            min-w-[280px]
          "
        >
          {(isSubmitting || isSaving) ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>{isSaving ? 'Guardando...' : 'Procesando...'}</span>
            </>
          ) : (
            <>
              <span>Continuar al pago</span>
              <svg 
                className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </>
          )}
        </button>
      </div>
    </form>
  )
}