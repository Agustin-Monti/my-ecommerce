// import { NextResponse } from 'next/server'
// import { createClient } from '@/lib/supabase/server'
// import { mercadopago } from '@/lib/mercadopago/client'
// import { Payment } from 'mercadopago'

// export async function POST(request: Request) {
//   try {
//     const body = await request.json()
    
//     // Verificar que sea una notificación de pago
//     if (body.type === 'payment') {
//       const paymentId = body.data.id
      
//       // Obtener información del pago
//       const payment = new Payment(mercadopago)
//       const paymentInfo = await payment.get({ id: paymentId })
      
//       // Actualizar orden en Supabase
//       const supabase = createClient()
      
//       const { error } = await supabase
//         .from('orders')
//         .update({
//           status: paymentInfo.status,
//           mercadopago_payment_id: paymentId,
//         })
//         .eq('mercadopago_preference_id', paymentInfo.preference_id)
      
//       if (error) throw error
//     }
    
//     return NextResponse.json({ received: true })
//   } catch (error) {
//     console.error('Webhook error:', error)
//     return NextResponse.json(
//       { error: 'Webhook processing failed' },
//       { status: 500 }
//     )
//   }
// }