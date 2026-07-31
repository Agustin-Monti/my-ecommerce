import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

export async function POST(request: Request) {
  try {
    const { name, email, phone, subject, message } = await request.json()

    // Validaciones básicas
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos' },
        { status: 400 }
      )
    }

    // Crear transporter con configuración de Gmail [citation:2][citation:8]
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false, // true para 465, false para 587 [citation:1][citation:8]
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD, // Contraseña de aplicación [citation:6]
      },
      tls: {
        // No fallar con certificados no verificados (útil en desarrollo)
        rejectUnauthorized: process.env.NODE_ENV === 'production' ? true : false,
      },
    })

    // Verificar conexión (opcional pero recomendado) [citation:2]
    await transporter.verify()
    console.log('SMTP connection verified')

    // Configurar el email [citation:8][citation:10]
    const mailOptions = {
      from: `"${name} via MateShop" <${process.env.GMAIL_USER}>`,
      to: process.env.CONTACT_EMAIL || process.env.GMAIL_USER,
      replyTo: email,
      subject: `Nuevo mensaje de contacto: ${subject}`,
      text: `
Nombre: ${name}
Email: ${email}
Teléfono: ${phone || 'No especificado'}
Asunto: ${subject}

Mensaje:
${message}
      `,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2563eb; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
            .field { margin-bottom: 15px; }
            .label { font-weight: bold; color: #4b5563; }
            .value { margin-top: 5px; padding: 10px; background: white; border-radius: 4px; }
            .message { white-space: pre-wrap; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2 style="margin:0;">Nuevo mensaje de contacto</h2>
            </div>
            <div class="content">
              <div class="field">
                <div class="label">Nombre:</div>
                <div class="value">${name}</div>
              </div>
              <div class="field">
                <div class="label">Email:</div>
                <div class="value">${email}</div>
              </div>
              ${phone ? `
              <div class="field">
                <div class="label">Teléfono:</div>
                <div class="value">${phone}</div>
              </div>
              ` : ''}
              <div class="field">
                <div class="label">Asunto:</div>
                <div class="value">${subject}</div>
              </div>
              <div class="field">
                <div class="label">Mensaje:</div>
                <div class="value message">${message.replace(/\n/g, '<br>')}</div>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
    }

    // Enviar el email [citation:2]
    const info = await transporter.sendMail(mailOptions)
    console.log('Email sent:', info.messageId)

    return NextResponse.json({
      success: true,
      message: 'Mensaje enviado correctamente'
    })

  } catch (error) {
    console.error('Contact form error:', error)
    
    // Errores comunes [citation:3][citation:7]
    let errorMessage = 'Error al enviar el mensaje'
    
    if (error.code === 'EAUTH') {
      errorMessage = 'Error de autenticación. Verifica tus credenciales de Gmail.'
    } else if (error.code === 'ESOCKET' || error.code === 'ETIMEDOUT') {
      errorMessage = 'Error de conexión. Verifica tu firewall o red.' [citation:3]
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}