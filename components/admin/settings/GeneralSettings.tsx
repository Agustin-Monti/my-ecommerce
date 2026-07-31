'use client'

import { Settings, CreditCard, Clock, Globe, DollarSign, SunMoon } from 'lucide-react'

interface GeneralSettingsProps {
  settings: any
  onUpdate: (settings: any) => void
}

export default function GeneralSettings({ settings, onUpdate }: GeneralSettingsProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 rounded-lg">
            <Settings className="w-5 h-5 text-gray-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Preferencias generales</h2>
            <p className="text-xs text-gray-500 mt-0.5">Moneda, zona horaria y otras configuraciones</p>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-indigo-500" />
                Moneda
              </span>
            </label>
            <select
              value={settings.currency || 'ARS'}
              onChange={(e) => onUpdate({ ...settings, currency: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 text-base appearance-none bg-white"
            >
              <option value="ARS">Peso Argentino (ARS)</option>
              <option value="USD">Dólar Estadounidense (USD)</option>
              <option value="BRL">Real Brasileño (BRL)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-500" />
                Zona horaria
              </span>
            </label>
            <select
              value={settings.timezone || 'America/Argentina/Buenos_Aires'}
              onChange={(e) => onUpdate({ ...settings, timezone: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 text-base appearance-none bg-white"
            >
              <option value="America/Argentina/Buenos_Aires">Buenos Aires (ART)</option>
              <option value="America/New_York">Nueva York (EST)</option>
              <option value="America/Sao_Paulo">São Paulo (BRT)</option>
            </select>
          </div>
        </div>

        {/* Resumen de configuración */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2">
              <SunMoon className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">Configuración actual:</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <span className="px-3 py-1.5 bg-white rounded-lg text-gray-600 text-xs border border-gray-200">
                Moneda: {settings.currency || 'ARS'}
              </span>
              <span className="px-3 py-1.5 bg-white rounded-lg text-gray-600 text-xs border border-gray-200">
                Zona horaria: {(settings.timezone || 'America/Argentina/Buenos_Aires').split('/').pop()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}