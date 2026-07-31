import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { randomBytes } from 'crypto'

export async function POST(request: Request) {
  try {
    const { email, name, interests } = await request.json()
    
    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Email inválido' },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    
    // ✅ Generar código de descuento único
    const discountCode = `MATESHOP${randomBytes(4).toString('hex').toUpperCase()}`
    
    // 1. Guardar en Supabase - AHORA CON DISCOUNT_CODE
    const { error: dbError } = await supabase
      .from('newsletter_subscribers')
      .insert({
        email,
        name: name || null,
        interests: interests || [],
        status: 'pending',
        discount_code: discountCode, // 👈 Guardamos el código
        discount_used: false
      })

    if (dbError) {
      if (dbError.code === '23505') {
        return NextResponse.json(
          { error: 'Este email ya está suscrito' },
          { status: 409 }
        )
      }
      throw dbError
    }

    // 2. Enviar a Brevo (crear/actualizar contacto)
    const brevoResponse = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY!,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        attributes: {
          NOMBRE: name || '',
          INTERESES: interests?.join(', ') || '',
          FUENTE: 'Newsletter Homepage',
          CODIGO_DESCUENTO: discountCode // 👈 También lo enviamos a Brevo como atributo
        },
        listIds: [2],
        updateEnabled: true
      })
    })

    if (!brevoResponse.ok) {
      const errorText = await brevoResponse.text()
      console.error('Brevo contact error:', errorText)
    }

    // 3. Enviar email de bienvenida con el código generado
    const emailResponse = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY!,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: 'MateShop',
          email: 'agustinnicolasmonti@gmail.com'
        },
        to: [{ email }],
        subject: '🎁 ¡Bienvenido a MateShop! Aquí tienes tu 10% OFF',
        htmlContent: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Bienvenido a MateShop</title>
          </head>
          <body style="font-family: 'Helvetica', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0;">
            <div style="max-width: 600px; margin: 0 auto; background: #ffffff;">
              
              <!-- Header con gradiente -->
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="color: white; margin: 0; font-size: 32px;">¡Bienvenido a MateShop!</h1>
              </div>
              
              <!-- Contenido -->
              <div style="padding: 40px 30px; background: #f9f9f9; border-radius: 0 0 10px 10px;">
                <p style="font-size: 18px; margin-bottom: 20px;">Hola ${name || 'amigo matero'},</p>
                
                <p style="margin-bottom: 25px; color: #555;">
                  Gracias por suscribirte a nuestro newsletter. Estamos felices de tenerte en la comunidad de amantes del mate.
                </p>
                
                <p style="margin-bottom: 15px; font-weight: bold;">Como regalo de bienvenida, aquí tienes tu <span style="color: #667eea;">10% de descuento</span>:</p>
                
                <!-- Código de descuento personalizado -->
                <div style="background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%); padding: 20px; text-align: center; border-radius: 8px; margin: 25px 0;">
                  <span style="font-size: 32px; font-weight: 900; letter-spacing: 4px; color: #333;">${discountCode}</span>
                </div>
                
                <!-- Botón CTA -->
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${process.env.NEXT_PUBLIC_APP_URL}/productos" 
                     style="background: #667eea; color: white; padding: 14px 35px; text-decoration: none; border-radius: 50px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    👉 Comprar ahora
                  </a>
                </div>
                
                <!-- Beneficios -->
                <div style="margin-top: 40px; border-top: 1px solid #e0e0e0; padding-top: 25px;">
                  <p style="font-weight: bold; margin-bottom: 15px;">Con tu suscripción recibirás:</p>
                  <ul style="list-style: none; padding: 0;">
                    <li style="margin-bottom: 10px;">✨ Ofertas exclusivas para suscriptores</li>
                    <li style="margin-bottom: 10px;">🧉 Novedades de productos primero</li>
                    <li style="margin-bottom: 10px;">📝 Consejos para preparar el mejor mate</li>
                    <li style="margin-bottom: 10px;">🎁 Sorteos mensuales</li>
                  </ul>
                </div>
                
                <!-- Footer -->
                <div style="margin-top: 40px; font-size: 12px; color: #999; text-align: center; border-top: 1px solid #e0e0e0; padding-top: 20px;">
                  <p>MateShop - La mejor tienda de mates online</p>
                  <p>
                    <a href="${process.env.NEXT_PUBLIC_APP_URL}/unsubscribe?email=${email}" style="color: #999;">Cancelar suscripción</a> | 
                    <a href="${process.env.NEXT_PUBLIC_APP_URL}/terminos" style="color: #999;">Términos y condiciones</a>
                  </p>
                </div>
              </div>
            </div>
          </body>
          </html>
        `
      })
    })

    if (!emailResponse.ok) {
      const errorText = await emailResponse.text()
      console.error('Brevo email error:', errorText)
    }

    // 4. Actualizar estado en Supabase (ya está actualizado, pero confirmamos)
    await supabase
      .from('newsletter_subscribers')
      .update({ status: 'active' })
      .eq('email', email)

    // ✅ Devolvemos el código al frontend por si quieres mostrarlo
    return NextResponse.json({ 
      success: true,
      message: '¡Suscripción exitosa! Revisa tu email.',
      discountCode // 👈 Enviamos el código al frontend
    })

  } catch (error) {
    console.error('Newsletter error:', error)
    return NextResponse.json(
      { error: 'Error al procesar la suscripción' },
      { status: 500 }
    )
  }
}