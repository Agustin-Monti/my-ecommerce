import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import nodemailer from 'nodemailer'

export async function POST(request: Request) {
  try {
    const { items, userData, total, metodoEnvio } = await request.json()
    const supabase = await createClient()

    // Obtener usuario actual
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // 1. Crear la orden
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        status: 'pending',
        total_amount: total,
        shipping_address: `${userData.calle}, ${userData.ciudad}, ${userData.provincia}`,
        shipping_city: userData.ciudad,
        shipping_country: 'Argentina',
        shipping_postal_code: userData.codigoPostal,
        payment_method: 'transferencia',
        payment_status: 'pending'
      })
      .select()
      .single()

    if (orderError) {
      console.error('Error creating order:', orderError)
      throw orderError
    }

    // 2. Crear los items de la orden
    const orderItems = items.map((item: any) => ({
      order_id: order.id,
      product_id: item.product_id,
      product_name: item.name,
      product_price: item.price,
      quantity: item.quantity,
      subtotal: item.price * item.quantity
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems)

    if (itemsError) {
      console.error('Error creating order items:', itemsError)
      throw itemsError
    }

    // 3. Vaciar el carrito
    await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id)

    // 4. ENVIAR EMAIL DE CONFIRMACIÓN CON NODEMAILER
    try {
      // Configurar transporter (igual que en tu contacto)
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_APP_PASSWORD,
        },
      })

      // Formatear productos para el email
      const productosLista = items.map((item: any) => 
        `<tr>
          <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.name}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">$${item.price.toLocaleString('es-AR')}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">$${(item.price * item.quantity).toLocaleString('es-AR')}</td>
        </tr>`
      ).join('')

      // Configurar email
      const mailOptions = {
        from: `"MateShop" <${process.env.GMAIL_USER}>`,
        to: user.email,
        subject: `Confirmación de pedido #${order.order_number}`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <title>Confirmación de pedido</title>
          </head>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="color: white; margin: 0;">¡Gracias por tu compra!</h1>
              </div>
              
              <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
                <p style="font-size: 18px;">Hola ${userData.nombre} ${userData.apellido},</p>
                
                <p>Hemos recibido tu pedido <strong>#${order.order_number}</strong> con éxito.</p>
                
                <div style="background: #e6f3ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
                  <h3 style="margin-top: 0; color: #2563eb;">Detalles del pago</h3>
                  <p><strong>Método de pago:</strong> Transferencia bancaria</p>
                  <p><strong>Estado:</strong> Pendiente de pago</p>
                  <p><strong>Total a transferir:</strong> <span style="font-size: 20px; font-weight: bold; color: #2563eb;">$${total.toLocaleString('es-AR')}</span></p>
                </div>
                
                <h3 style="color: #374151;">Productos</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <thead>
                    <tr style="background: #2563eb; color: white;">
                      <th style="padding: 10px; text-align: left;">Producto</th>
                      <th style="padding: 10px; text-align: center;">Cant.</th>
                      <th style="padding: 10px; text-align: right;">Precio</th>
                      <th style="padding: 10px; text-align: right;">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${productosLista}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colspan="3" style="padding: 10px; text-align: right; font-weight: bold;">Total:</td>
                      <td style="padding: 10px; text-align: right; font-weight: bold; color: #2563eb;">$${total.toLocaleString('es-AR')}</td>
                    </tr>
                  </tfoot>
                </table>
                
                <h3 style="color: #374151; margin-top: 30px;">Dirección de envío</h3>
                <p style="background: #f3f4f6; padding: 15px; border-radius: 8px;">
                  ${userData.calle}<br>
                  ${userData.ciudad}, ${userData.provincia} (CP: ${userData.codigoPostal})
                </p>
                
                <div style="text-align: center; margin-top: 30px;">
                  <a href="${process.env.NEXT_PUBLIC_APP_URL}/account/orders" 
                     style="background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px;">
                    Ver mi pedido
                  </a>
                </div>
                
                <p style="margin-top: 30px; font-size: 12px; color: #666; text-align: center;">
                  MateShop <br>
                  Ante cualquier duda, respondé a este email o contactanos a hola@mateshop.com
                </p>
              </div>
            </div>
          </body>
          </html>
        `
      }

      await transporter.sendMail(mailOptions)
      console.log('✅ Email de confirmación enviado a:', user.email)

    } catch (emailError) {
      console.error('❌ Error al enviar email:', emailError)
      // No fallamos la orden si el email no se envía
    }

    return NextResponse.json({ 
      success: true, 
      orderId: order.id,
      orderNumber: order.order_number 
    })

  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Error al crear el pedido' },
      { status: 500 }
    )
  }
}