import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

export async function POST(request: Request) {
  try {
    const { orderId, orderNumber, customerEmail, customerName, total } = await request.json()

    // Configurar transporter (igual que en contacto)
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    })

    // Formatear precio
    const formatPrice = (price: number) => {
      return price.toLocaleString('es-AR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
    }

    // Configurar email
    const mailOptions = {
      from: `"MateShop" <${process.env.GMAIL_USER}>`,
      to: customerEmail,
      subject: `✅ Pago confirmado - Pedido #${orderNumber}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Pago confirmado</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0;">¡Pago confirmado!</h1>
            </div>
            
            <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
              <p style="font-size: 18px;">Hola ${customerName},</p>
              
              <p>Te confirmamos que hemos recibido el pago de tu pedido <strong>#${orderNumber}</strong>.</p>
              
              <div style="background: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
                <p style="margin: 0; font-size: 16px; color: #065f46;">Monto acreditado:</p>
                <p style="font-size: 32px; font-weight: bold; color: #059669; margin: 10px 0;">$${formatPrice(total)}</p>
              </div>
              
              <h3 style="color: #374151;">¿Qué sigue ahora?</h3>
              <ol style="margin-bottom: 30px;">
                <li>Estamos preparando tu pedido para envío</li>
                <li>Te enviaremos un email cuando el paquete sea despachado</li>
                <li>Podrás seguir tu pedido desde tu cuenta</li>
              </ol>
              
              <div style="text-align: center; margin-top: 30px;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/account/orders/${orderId}" 
                   style="background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px;">
                  Ver mi pedido
                </a>
              </div>
              
              <p style="margin-top: 30px; font-size: 12px; color: #666; text-align: center;">
                MateShop<br>
                Ante cualquier duda, contactanos a hola@mateshop.com
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    }

    await transporter.sendMail(mailOptions)
    console.log('✅ Email de confirmación de pago enviado a:', customerEmail)

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('❌ Error sending payment confirmation email:', error)
    return NextResponse.json(
      { error: 'Error al enviar email' },
      { status: 500 }
    )
  }
}