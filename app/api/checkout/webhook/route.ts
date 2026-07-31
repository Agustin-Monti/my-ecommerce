import { NextResponse, NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { MercadoPagoConfig, Payment } from 'mercadopago';

const client = new MercadoPagoConfig({ 
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN! 
});

export async function POST(request: NextRequest) { // 👈 Usamos NextRequest
  try {
    const body = await request.json();
    console.log('🔔 Webhook recibido:', body);
    
    // Obtener parámetros de la URL (si vienen como query params)
    const searchParams = request.nextUrl.searchParams;
    const paymentIdFromQuery = searchParams.get('data.id');
    
    // Si es una notificación de prueba de configuración
    if (body.data?.id === '123456' && body.type === 'payment') {
      console.log('✅ Notificación de prueba recibida, ignorando');
      return NextResponse.json({ received: true });
    }
    
    if (body.type === 'payment') {
      // Obtener el ID del pago (puede venir en data.id o en el query param)
      const paymentId = body.data?.id || paymentIdFromQuery;
      
      if (!paymentId) {
        console.log('⚠️ No se recibió ID de pago');
        return NextResponse.json({ received: true });
      }

      console.log('💰 Buscando información del pago:', paymentId);
      
      try {
        const payment = new Payment(client);
        const paymentInfo = await payment.get({ id: paymentId });
        
        console.log('💳 Información del pago:', paymentInfo);
        
        const supabase = await createClient();
        
        // Buscar la orden por external_reference
        const { data: order, error: orderError } = await supabase
          .from('orders')
          .select('id, status, payment_status')
          .eq('id', paymentInfo.external_reference)
          .single();

        if (orderError || !order) {
          console.error('❌ Orden no encontrada:', paymentInfo.external_reference);
          return NextResponse.json({ received: true });
        }

        // Actualizar el pedido
        const updateData: any = {
          payment_status: paymentInfo.status === 'approved' ? 'approved' : 'rejected',
          mercadopago_payment_id: paymentId,
          mercadopago_status_detail: paymentInfo.status_detail,
          updated_at: new Date().toISOString()
        };

        // Si el pago fue aprobado, actualizar también el estado del pedido
        if (paymentInfo.status === 'approved') {
          updateData.status = 'paid';
        }

        const { error: updateError } = await supabase
          .from('orders')
          .update(updateData)
          .eq('id', paymentInfo.external_reference);

        if (updateError) {
          console.error('❌ Error actualizando orden:', updateError);
        } else {
          console.log('✅ Orden actualizada:', paymentInfo.external_reference);
        }

        // Si el pago fue aprobado, enviar email de confirmación (opcional)
        if (paymentInfo.status === 'approved') {
          console.log('📧 Pago aprobado, debería enviarse email de confirmación');
        }

      } catch (mpError) {
        console.error('❌ Error al obtener información del pago:', mpError);
        // No fallamos la respuesta, solo logueamos el error
      }
    }

    return NextResponse.json({ received: true });

  } catch (error) {
    console.error('❌ Webhook error general:', error);
    return NextResponse.json(
      { error: 'Error' },
      { status: 500 }
    );
  }
}

// También soportamos GET por si acaso
export async function GET(request: NextRequest) {
  return POST(request);
}