'use client'

import { Truck, DollarSign, Package, Info } from 'lucide-react'

interface ShippingSettingsProps {
  settings: any
  onUpdate: (settings: any) => void
}

export default function ShippingSettings({ settings, onUpdate }: ShippingSettingsProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-50 rounded-lg">
            <Truck className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Configuración de envío</h2>
            <p className="text-xs text-gray-500 mt-0.5">Costos y condiciones de envío</p>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-green-500" />
                Monto mínimo para envío gratis
              </span>
            </label>
            <input
              type="number"
              value={settings.free_shipping_min || 0}
              onChange={(e) => onUpdate({ ...settings, free_shipping_min: Number(e.target.value) })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-400 text-base"
              placeholder="0"
            />
            <div className="flex items-center gap-1.5 mt-2">
              <Info className="w-3 h-3 text-gray-400" />
              <p className="text-xs text-gray-400">
                Los pedidos que superen este monto tendrán envío gratis
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <Package className="w-4 h-4 text-orange-500" />
                Costo de envío estándar
              </span>
            </label>
            <input
              type="number"
              value={settings.shipping_cost || 0}
              onChange={(e) => onUpdate({ ...settings, shipping_cost: Number(e.target.value) })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-400 text-base"
              placeholder="0"
            />
            <div className="flex items-center gap-1.5 mt-2">
              <Info className="w-3 h-3 text-gray-400" />
              <p className="text-xs text-gray-400">
                Costo para pedidos que no alcanzan el mínimo
              </p>
            </div>
          </div>
        </div>

        {/* Resumen visual */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Resumen:</span>
            <div className="flex gap-4">
              <span className="text-gray-500">
                Envío gratis: ${settings.free_shipping_min?.toLocaleString() || 0}
              </span>
              <span className="text-gray-500">
                Envío estándar: ${settings.shipping_cost?.toLocaleString() || 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}