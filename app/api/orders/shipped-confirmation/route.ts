import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

export async function POST(request: Request) {
  try {
    const { orderId, orderNumber, customerEmail, customerName, address, city, postalCode } = await request.json()

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    })

    const mailOptions = {
      from: `"MateShop" <${process.env.GMAIL_USER}>`,
      to: customerEmail,
      subject: `🚚 Tu pedido #${orderNumber} ha sido enviado`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Pedido enviado</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0;">¡Tu pedido está en camino!</h1>
            </div>
            
            <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
              <p style="font-size: 18px;">Hola ${customerName},</p>
              
              <p>Te informamos que tu pedido <strong>#${orderNumber}</strong> ha sido enviado y está en camino.</p>
              
              <div style="background: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #1e40af; margin-top: 0;">📦 Detalles del envío</h3>
                <p style="margin: 5px 0;"><strong>Dirección:</strong> ${address}</p>
                <p style="margin: 5px 0;"><strong>Ciudad:</strong> ${city}</p>
                <p style="margin: 5px 0;"><strong>Código Postal:</strong> ${postalCode}</p>
              </div>
              
              <h3 style="color: #374151;">Próximos pasos</h3>
              <ul>
                <li>El plazo de entrega estimado es de 3 a 5 días hábiles</li>
                <li>Podés seguir el estado de tu pedido desde tu cuenta</li>
                <li>Te avisaremos cuando sea entregado</li>
              </ul>
              
              <div style="text-align: center; margin-top: 30px;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/account/orders/${orderId}" 
                   style="background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px;">
                  Seguir mi pedido
                </a>
              </div>
              
              <p style="margin-top: 30px; font-size: 12px; color: #666; text-align: center;">
                MateShop - La mejor tienda de mates online<br>
                Ante cualquier duda, respondé a este email
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    }

    await transporter.sendMail(mailOptions)
    console.log('✅ Email de envío enviado a:', customerEmail)

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('❌ Error sending shipped email:', error)
    return NextResponse.json(
      { error: 'Error al enviar email' },
      { status: 500 }
    )
  }
}