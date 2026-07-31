import { MercadoPagoConfig, Preference } from 'mercadopago';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const client = new MercadoPagoConfig({ 
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN! 
});

export async function POST(request: Request) {
  try {
    const { items, userData, total } = await request.json();
    
    // Validaciones
    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'El carrito está vacío' }, { status: 400 });
    }

    if (!userData) {
      return NextResponse.json({ error: 'Faltan datos de envío' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Usuario no autenticado' }, { status: 401 });
    }

    console.log('📝 Creando orden para usuario:', user.id);

    // 1. Crear orden en la base de datos
    const { data: order, error } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        total_amount: total,
        payment_status: 'pending',
        payment_method: 'mercadopago',
        status: 'pending',
        shipping_address: `${userData.calle}, ${userData.ciudad}, ${userData.provincia}`,
        shipping_city: userData.ciudad,
        shipping_country: 'Argentina',
        shipping_postal_code: userData.codigoPostal
      })
      .select()
      .single();

    if (error) {
      console.error('❌ Error creating order:', error);
      return NextResponse.json({ error: 'Error al crear la orden' }, { status: 500 });
    }

    console.log('✅ Orden creada:', order.id);

    // 2. Crear items de la orden
    if (items && items.length > 0) {
      const orderItems = items.map((item: any) => ({
        order_id: order.id,
        product_id: item.product_id,
        product_name: item.name,
        product_price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error('❌ Error creating order items:', itemsError);
      } else {
        console.log('✅ Items de orden creados:', orderItems.length);
      }
    }

    // 3. Vaciar el carrito
    await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id);
    
    console.log('✅ Carrito vaciado');

    // 4. Crear preferencia en Mercado Pago
    const preference = new Preference(client);
    
    // Construir URLs de retorno
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const successUrl = `${baseUrl}/checkout/success?order_id=${order.id}`;
    const failureUrl = `${baseUrl}/checkout/failure`;
    const pendingUrl = `${baseUrl}/checkout/pending`;
    
    console.log('🔗 URLs de retorno:', { successUrl, failureUrl, pendingUrl });

    const preferenceData = {
      body: {
        items: items.map((item: any) => ({
          title: item.name,
          quantity: Number(item.quantity),
          unit_price: Number(item.price),
          currency_id: 'ARS'
        })),
        payer: {
          email: user.email
        },
        back_urls: {
          success: successUrl,
          failure: failureUrl,
          pending: pendingUrl
        },
        auto_return: 'approved',
        external_reference: order.id,
        notification_url: `${baseUrl}/api/checkout/webhook`,
        statement_descriptor: 'MATESHOP'
      }
    };

    console.log('📦 Enviando preferencia a Mercado Pago:', JSON.stringify(preferenceData, null, 2));

    const result = await preference.create(preferenceData);

    console.log('✅ Preferencia creada:', result.id);

    return NextResponse.json({ 
      preferenceId: result.id,
      initPoint: result.init_point,
      sandboxInitPoint: result.sandbox_init_point
    });

  } catch (error: any) {
    console.error('❌ Error en checkout:', error);
    
    // Error específico de Mercado Pago
    if (error.cause) {
      console.error('Causa del error:', error.cause);
    }
    
    return NextResponse.json(
      { error: error.message || 'Error al crear el pago' },
      { status: 500 }
    );
  }
}