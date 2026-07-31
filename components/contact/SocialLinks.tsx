'use client'

import { Instagram, Facebook, Twitter, Youtube, Linkedin } from 'lucide-react'

const socialLinks = [
  {
    name: 'Instagram',
    icon: Instagram,
    href: 'https://instagram.com/mateshop',
    color: 'hover:text-pink-600',
    bgColor: 'bg-pink-100',
    iconColor: 'text-pink-600'
  },
  {
    name: 'Facebook',
    icon: Facebook,
    href: 'https://facebook.com/mateshop',
    color: 'hover:text-blue-600',
    bgColor: 'bg-blue-100',
    iconColor: 'text-blue-600'
  },
  {
    name: 'Twitter',
    icon: Twitter,
    href: 'https://twitter.com/mateshop',
    color: 'hover:text-sky-500',
    bgColor: 'bg-sky-100',
    iconColor: 'text-sky-500'
  },
  {
    name: 'YouTube',
    icon: Youtube,
    href: 'https://youtube.com/mateshop',
    color: 'hover:text-red-600',
    bgColor: 'bg-red-100',
    iconColor: 'text-red-600'
  },
  {
    name: 'LinkedIn',
    icon: Linkedin,
    href: 'https://linkedin.com/company/mateshop',
    color: 'hover:text-blue-700',
    bgColor: 'bg-blue-100',
    iconColor: 'text-blue-700'
  }
]

export default function SocialLinks() {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Seguinos en redes
      </h3>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {socialLinks.map((social) => {
          const Icon = social.icon
          return (
            <a
              key={social.name}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors group"
            >
              <div className={`w-12 h-12 ${social.bgColor} rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform`}>
                <Icon className={`w-6 h-6 ${social.iconColor}`} />
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                {social.name}
              </span>
            </a>
          )
        })}
      </div>
    </div>
  )
}