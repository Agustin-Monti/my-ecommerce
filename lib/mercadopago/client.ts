// import { MercadoPagoConfig, Preference } from 'mercadopago'

// // Cliente para el backend
// export const mercadopago = new MercadoPagoConfig({ 
//   accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN! 
// })

// // Tipos para las preferencias
// export type PreferenceCreateData = {
//   items: Array<{
//     title: string
//     quantity: number
//     unit_price: number
//     currency_id?: string
//   }>
//   back_urls?: {
//     success?: string
//     failure?: string
//     pending?: string
//   }
//   auto_return?: 'approved' | 'all'
//   notification_url?: string
//   external_reference?: string
// }

// export const createPreference = async (data: PreferenceCreateData) => {
//   const preference = new Preference(mercadopago)
//   return await preference.create({ body: data })
// }