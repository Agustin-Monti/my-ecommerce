import { z } from 'zod'

export const checkoutSchema = z.object({
  // Información de contacto
  nombre: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  apellido: z.string().min(2, 'El apellido debe tener al menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  telefono: z.string().min(6, 'Teléfono inválido'),
  
  // Dirección de envío
  calle: z.string().min(5, 'La dirección debe tener al menos 5 caracteres'),
  ciudad: z.string().min(2, 'La ciudad debe tener al menos 2 caracteres'),
  codigoPostal: z.string().min(3, 'Código postal inválido'),
  provincia: z.string().min(2, 'Seleccioná una provincia'),
  
  // Instrucciones adicionales (opcional)
  instrucciones: z.string().optional(),
  
  // Método de envío
  metodoEnvio: z.enum(['estandar', 'express']),
  
  // Guardar información
  guardarInfo: z.boolean().default(false),
})

export type CheckoutFormData = z.infer<typeof checkoutSchema>