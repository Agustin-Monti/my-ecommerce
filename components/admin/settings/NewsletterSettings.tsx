'use client'

import { Mail, Key, Bell, AlertCircle, Send } from 'lucide-react'

interface NewsletterSettingsProps {
  settings: any
  onUpdate: (settings: any) => void
}

export default function NewsletterSettings({ settings, onUpdate }: NewsletterSettingsProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-50 rounded-lg">
            <Mail className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Configuración de newsletter</h2>
            <p className="text-xs text-gray-500 mt-0.5">Notificaciones y servicios de email</p>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-purple-500" />
                Email para notificaciones
              </span>
            </label>
            <input
              type="email"
              value={settings.notification_email || ''}
              onChange={(e) => onUpdate({ ...settings, notification_email: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-400 text-base"
              placeholder="pedidos@mateshop.com"
            />
            <div className="flex items-center gap-1.5 mt-2">
              <Send className="w-3 h-3 text-gray-400" />
              <p className="text-xs text-gray-400">
                Las notificaciones de pedidos se enviarán a este email
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <Key className="w-4 h-4 text-purple-500" />
                API Key de Brevo
              </span>
            </label>
            <input
              type="password"
              value={settings.newsletter_api_key || ''}
              onChange={(e) => onUpdate({ ...settings, newsletter_api_key: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-400 text-base"
              placeholder="xkeysib-..."
            />
            <div className="flex items-center gap-1.5 mt-2">
              <AlertCircle className="w-3 h-3 text-gray-400" />
              <p className="text-xs text-gray-400">
                Para conectar el newsletter con Brevo. Déjalo vacío si no lo usas.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}