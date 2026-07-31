'use client'

import Link from 'next/link'
import Image from 'next/image'
import { 
  Facebook, 
  Instagram, 
  Twitter, 
  Youtube, 
  Mail, 
  Phone, 
  MapPin,
  CreditCard,
  Shield,
  Truck,
  Heart
} from 'lucide-react'

const footerLinks = {
  productos: [
    { name: 'Termos', href: '/products?category=Termos' },
    { name: 'Mates', href: '/products?category=Mates' },
    { name: 'Materas', href: '/products?category=Materas' },
    { name: 'Accesorios', href: '/products?category=Accesorios' },
    { name: 'Bombillas', href: '/products?category=Bombillas' },
    { name: 'Ofertas', href: '/offers' },
  ],
  información: [
    { name: 'Sobre nosotros', href: '/about' },
    { name: 'Blog matero', href: '/blog' },
    { name: 'Preguntas frecuentes', href: '/faq' },
    { name: 'Envíos y devoluciones', href: '/shipping' },
    { name: 'Términos y condiciones', href: '/terms' },
    { name: 'Política de privacidad', href: '/privacy' },
  ],
  contacto: [
    { name: 'contacto@mateshop.com', href: 'mailto:contacto@mateshop.com', icon: Mail },
    { name: '+54 11 1234-5678', href: 'tel:+541112345678', icon: Phone },
    { name: 'Buenos Aires, Argentina', href: '#', icon: MapPin },
  ]
}

const socialMedia = [
  { name: 'Instagram', icon: Instagram, href: 'https://instagram.com/mateshop', color: 'hover:text-pink-600' },
  { name: 'Facebook', icon: Facebook, href: 'https://facebook.com/mateshop', color: 'hover:text-blue-600' },
  { name: 'Twitter', icon: Twitter, href: 'https://twitter.com/mateshop', color: 'hover:text-sky-500' },
  { name: 'YouTube', icon: Youtube, href: 'https://youtube.com/mateshop', color: 'hover:text-red-600' },
]

const paymentMethods = [
  { name: 'Visa', icon: '/images/payments/visa.svg' },
  { name: 'Mastercard', icon: '/images/payments/mastercard.svg' },
  { name: 'PayPal', icon: '/images/payments/paypal.svg' },
  { name: 'Mercado Pago', icon: '/images/payments/mercadopago.svg' },
  { name: 'Transferencia', icon: '/images/payments/transfer.svg' },
]

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gradient-to-b from-gray-900 to-gray-950 text-white mt-12">
      {/* Main footer content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          
          {/* Columna 1: Logo y descripción (lg:col-span-3) */}
          <div className="lg:col-span-3">
            <div className="flex items-center gap-2 mb-4">
              {/* <div className="relative w-10 h-10">
                <Image
                  src="/logo.png"
                  alt="MateShop"
                  fill
                  className="object-contain"
                />
              </div> */}
              <span className="text-xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                MateShop
              </span>
            </div>
            <p className="text-gray-400 text-sm mb-6">
              Tu tienda especializada en productos para el mate. 
              Ofrecemos la mejor calidad para tus momentos de tradición argentina.
            </p>
            
            {/* Redes sociales */}
            <div className="flex gap-3">
              {socialMedia.map((social) => {
                const Icon = social.icon
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`bg-gray-800 p-2 rounded-lg hover:bg-gray-700 transition-colors ${social.color}`}
                    aria-label={social.name}
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Columna 2: Productos (lg:col-span-2) */}
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-lg mb-4 text-yellow-400">Productos</h4>
            <ul className="space-y-2">
              {footerLinks.productos.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-yellow-400 transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Columna 3: Información (lg:col-span-2) */}
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-lg mb-4 text-yellow-400">Información</h4>
            <ul className="space-y-2">
              {footerLinks.información.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-yellow-400 transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Columna 4: Contacto (lg:col-span-2) */}
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-lg mb-4 text-yellow-400">Contacto</h4>
            <ul className="space-y-3">
              {footerLinks.contacto.map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.name}>
                    <a
                      href={item.href}
                      className="flex items-center gap-2 text-gray-400 hover:text-yellow-400 transition-colors text-sm"
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span>{item.name}</span>
                    </a>
                  </li>
                )
              })}
            </ul>

            {/* Horario de atención */}
            <div className="mt-4 pt-4 border-t border-gray-800">
              <p className="text-sm text-gray-400">
                <span className="block font-medium text-white">Horario de atención:</span>
                Lun a Vie: 9:00 - 18:00 hs
                <br />
                Sábados: 9:00 - 13:00 hs
              </p>
            </div>
          </div>

          {/* Columna 5: Métodos de pago (lg:col-span-3) */}
          <div className="lg:col-span-3">
            <h4 className="font-semibold text-lg mb-4 text-yellow-400">Métodos de pago</h4>
            
            {/* Grid de métodos de pago */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {paymentMethods.map((method) => (
                <div
                  key={method.name}
                  className="bg-gray-800 rounded-lg p-2 flex items-center justify-center hover:bg-gray-700 transition-colors"
                  title={method.name}
                >
                  {method.icon ? (
                    <Image
                      src={method.icon}
                      alt={method.name}
                      width={40}
                      height={25}
                      className="object-contain"
                    />
                  ) : (
                    <CreditCard className="w-6 h-6 text-gray-400" />
                  )}
                </div>
              ))}
            </div>

            {/* Sellos de confianza */}
            <div className="flex flex-wrap gap-3 mt-4">
              <div className="flex items-center gap-1 bg-gray-800 px-3 py-1 rounded-full">
                <Shield className="w-4 h-4 text-green-400" />
                <span className="text-xs text-gray-300">Compra segura</span>
              </div>
              <div className="flex items-center gap-1 bg-gray-800 px-3 py-1 rounded-full">
                <Truck className="w-4 h-4 text-blue-400" />
                <span className="text-xs text-gray-300">Envío garantizado</span>
              </div>
              <div className="flex items-center gap-1 bg-gray-800 px-3 py-1 rounded-full">
                <Heart className="w-4 h-4 text-red-400" />
                <span className="text-xs text-gray-300">+5k clientes</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright y legal */}
      <div className="border-t border-gray-800">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500">
              © {currentYear} MateShop. Todos los derechos reservados.
            </p>
            <div className="flex gap-6 text-sm">
              <Link href="/terms" className="text-gray-500 hover:text-yellow-400 transition-colors">
                Términos
              </Link>
              <Link href="/privacy" className="text-gray-500 hover:text-yellow-400 transition-colors">
                Privacidad
              </Link>
              <Link href="/cookies" className="text-gray-500 hover:text-yellow-400 transition-colors">
                Cookies
              </Link>
              <Link href="/sitemap" className="text-gray-500 hover:text-yellow-400 transition-colors">
                Mapa del sitio
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}