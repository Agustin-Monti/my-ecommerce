import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

export async function POST(request: Request) {
  try {
    const { orderId, orderNumber, customerEmail, customerName } = await request.json()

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
      subject: `✅ ¡Tu pedido #${orderNumber} ha sido entregado!`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Pedido entregado</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0;">¡Pedido entregado!</h1>
            </div>
            
            <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
              <p style="font-size: 18px;">Hola ${customerName},</p>
              
              <p>Te confirmamos que tu pedido <strong>#${orderNumber}</strong> ha sido entregado con éxito.</p>
              
              <div style="background: #d1fae5; padding: 30px; border-radius: 8px; margin: 20px 0; text-align: center;">
                <h2 style="color: #065f46; margin: 0;">¡Gracias por tu compra!</h2>
                <p style="margin: 15px 0 0 0; color: #047857;">Esperamos que disfrutes tus productos.</p>
              </div>
              
              <h3 style="color: #374151;">¿Cómo fue tu experiencia?</h3>
              <p>Nos encantaría saber tu opinión sobre los productos que compraste.</p>
              
              <div style="text-align: center; margin: 20px 0;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/products" 
                   style="background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-right: 10px;">
                  Seguir comprando
                </a>
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/contact" 
                   style="background: #6b7280; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px;">
                  Contactar
                </a>
              </div>
              
              <p style="margin-top: 30px; font-size: 12px; color: #666; text-align: center;">
                MateShop - La mejor tienda de mates online<br>
                ¡Te esperamos para tu próxima compra!
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    }

    await transporter.sendMail(mailOptions)
    console.log('✅ Email de entrega enviado a:', customerEmail)

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('❌ Error sending delivered email:', error)
    return NextResponse.json(
      { error: 'Error al enviar email' },
      { status: 500 }
    )
  }
}