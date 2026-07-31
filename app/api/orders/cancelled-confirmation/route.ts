import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

export async function POST(request: Request) {
  try {
    const { orderId, orderNumber, customerEmail, customerName, total, paymentMethod } = await request.json()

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
      subject: `❌ Pedido #${orderNumber} cancelado`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Pedido cancelado</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0;">Pedido cancelado</h1>
            </div>
            
            <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
              <p style="font-size: 18px;">Hola ${customerName},</p>
              
              <p>Te informamos que tu pedido <strong>#${orderNumber}</strong> ha sido cancelado.</p>
              
              ${paymentMethod === 'transferencia' ? `
                <div style="background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0;">
                  <h3 style="color: #991b1b; margin-top: 0;">💰 Información sobre el reembolso</h3>
                  <p>Como el pago fue realizado por transferencia bancaria, el reembolso se procesará de la siguiente manera:</p>
                  <ul style="margin-top: 10px;">
                    <li>Te contactaremos al email registrado para coordinar el reembolso</li>
                    <li>El proceso puede demorar entre 5 a 7 días hábiles</li>
                    <li>Una vez procesado, recibirás un email de confirmación</li>
                  </ul>
                </div>
              ` : paymentMethod === 'mercadopago' ? `
                <div style="background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0;">
                  <h3 style="color: #991b1b; margin-top: 0;">💰 Información sobre el reembolso</h3>
                  <p>El reembolso se procesará automáticamente a través de Mercado Pago:</p>
                  <ul style="margin-top: 10px;">
                    <li>El dinero será devuelto a la misma tarjeta o medio de pago utilizado</li>
                    <li>El proceso puede demorar hasta 10 días hábiles</li>
                    <li>Recibirás la confirmación por parte de Mercado Pago</li>
                  </ul>
                </div>
              ` : ''}
              
              <h3 style="color: #374151;">¿Necesitas ayuda?</h3>
              <p>Si tenés alguna duda sobre la cancelación, no dudes en contactarnos.</p>
              
              <div style="text-align: center; margin: 20px 0;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/contact" 
                   style="background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-right: 10px;">
                  Contactar
                </a>
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/products" 
                   style="background: #6b7280; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px;">
                  Seguir comprando
                </a>
              </div>
              
              <p style="margin-top: 30px; font-size: 12px; color: #666; text-align: center;">
                MateShop - La mejor tienda de mates online<br>
                Lamentamos cualquier inconveniente.
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    }

    await transporter.sendMail(mailOptions)
    console.log('✅ Email de cancelación enviado a:', customerEmail)

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('❌ Error sending cancelled email:', error)
    return NextResponse.json(
      { error: 'Error al enviar email' },
      { status: 500 }
    )
  }
}