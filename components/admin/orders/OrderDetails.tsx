'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { 
  ArrowLeft, 
  Package, 
  User, 
  MapPin, 
  CreditCard, 
  Calendar,
  Printer,
  Mail,
  Phone,
  Truck,
  CheckCircle,
  RefreshCw,
  Edit,
  Save,
  FileText,
  AlertCircle
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { motion, AnimatePresence } from 'framer-motion'

interface OrderDetailsProps {
  order: any
}

export default function OrderDetails({ order }: OrderDetailsProps) {
  const router = useRouter()
  const [isUpdating, setIsUpdating] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editedStatus, setEditedStatus] = useState(order.status)
  const [editedPaymentStatus, setEditedPaymentStatus] = useState(order.payment_status)
  const [sendingEmail, setSendingEmail] = useState<string | null>(null)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const supabase = createClient()

  const formatPrice = (price: number) => {
    return price.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; bgColor: string; textColor: string }> = {
      pending: { label: 'Pendiente', bgColor: '#eab308', textColor: '#ffffff' },
      processing: { label: 'Procesando', bgColor: '#3b82f6', textColor: '#ffffff' },
      paid: { label: 'Pagado', bgColor: '#16a34a', textColor: '#ffffff' },
      shipped: { label: 'Enviado', bgColor: '#9333ea', textColor: '#ffffff' },
      delivered: { label: 'Entregado', bgColor: '#059669', textColor: '#ffffff' },
      cancelled: { label: 'Cancelado', bgColor: '#ef4444', textColor: '#ffffff' }
    }
    const config = statusConfig[status] || statusConfig.pending
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '4px 10px',
          borderRadius: '9999px',
          fontSize: '12px',
          fontWeight: '600',
          backgroundColor: config.bgColor,
          color: config.textColor
        }}
      >
        {config.label}
      </span>
    )
  }

  const getPaymentBadge = (status: string) => {
    if (status === 'approved') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px 10px',
            borderRadius: '9999px',
            fontSize: '12px',
            fontWeight: '600',
            backgroundColor: '#16a34a',
            color: '#ffffff'
          }}
        >
          ✅ Aprobado
        </span>
      )
    }
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          padding: '4px 10px',
          borderRadius: '9999px',
          fontSize: '12px',
          fontWeight: '600',
          backgroundColor: '#eab308',
          color: '#ffffff'
        }}
      >
        ⏳ Pendiente
      </span>
    )
  }

  const handleStatusUpdate = async () => {
    if (!isEditing) {
      setIsEditing(true)
      return
    }

    setIsUpdating(true)
    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status: editedStatus,
          payment_status: editedPaymentStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', order.id)

      if (error) throw error

      setShowSuccessMessage(true)
      setTimeout(() => setShowSuccessMessage(false), 3000)
      
      router.refresh()
      setIsEditing(false)
    } catch (error) {
      console.error('Error updating order:', error)
      alert('Error al actualizar el pedido')
    } finally {
      setIsUpdating(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const subtotal = order.order_items?.reduce(
    (acc: number, item: any) => acc + Number(item.subtotal), 0
  ) || 0

  return (
    <div className="max-w-6xl mx-auto">
      {/* Mensaje de éxito */}
      <AnimatePresence>
        {showSuccessMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-green-50 border border-green-200 rounded-lg shadow-lg py-2 px-4 flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-sm text-green-800">Estado actualizado correctamente</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/orders"
            className="text-gray-500 hover:text-gray-700 text-sm flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver
          </Link>
          <div className="h-5 w-px bg-gray-200" />
          <h1 className="text-lg font-semibold text-gray-900">
            Pedido <span className="text-blue-600">#{order.order_number}</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-3 py-1.5 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir
          </button>
          
          {/* BOTÓN EDITAR/GUARDAR CON ESTILOS FORZADOS */}
          <button
            onClick={handleStatusUpdate}
            disabled={isUpdating || sendingEmail !== null}
            style={{
              backgroundColor: isEditing ? '#16a34a' : '#2563eb',
              color: 'white',
              padding: '6px 16px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              border: 'none',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = isEditing ? '#15803d' : '#1d4ed8'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = isEditing ? '#16a34a' : '#2563eb'
            }}
          >
            {isUpdating || sendingEmail ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Guardando...</span>
              </>
            ) : isEditing ? (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Guardar cambios</span>
              </>
            ) : (
              <>
                <Edit className="w-3.5 h-3.5" />
                <span>Editar estado</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Grid principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Columna izquierda */}
        <div className="lg:col-span-2 space-y-5">
          {/* Productos */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <Package className="w-4 h-4 text-blue-500" />
                Productos
              </h2>
            </div>
            
            <div className="divide-y divide-gray-100">
              {order.order_items?.map((item: any) => {
                const primaryImage = item.products?.images?.find(
                  (img: any) => img.is_primary
                )?.image_url

                return (
                  <div key={item.id} className="p-3 flex gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      {primaryImage ? (
                        <Image
                          src={primaryImage}
                          alt={item.product_name}
                          width={48}
                          height={48}
                          className="object-cover w-full h-full"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-4 h-4 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{item.product_name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            ${formatPrice(item.product_price)} x {item.quantity}
                          </p>
                        </div>
                        <span className="font-semibold text-gray-900 text-sm">
                          ${formatPrice(item.subtotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Totales */}
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
              <div className="flex justify-end">
                <div className="w-56 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="text-gray-700">${formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Envío</span>
                    <span className="text-green-600">Gratis</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-gray-200">
                    <span className="text-sm font-medium text-gray-900">Total</span>
                    <span className="text-base font-bold text-blue-600">${formatPrice(order.total_amount)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Datos transferencia */}
          {order.payment_method === 'transferencia' && (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-500" />
                  Datos para transferencia
                </h2>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-gray-500">Banco</p>
                    <p className="font-medium text-gray-900">Banco de Entre Ríos</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">CBU</p>
                    <p className="font-mono text-xs text-gray-700 break-all">1234567890123456789012</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Alias</p>
                    <p className="font-medium text-gray-900">MATESHOP.CUENTA.MP</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Titular</p>
                    <p className="font-medium text-gray-900">MateShop S.R.L.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Columna derecha */}
        <div className="space-y-5">
          {/* Estado */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 bg-blue-50">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-blue-500" />
                Estado del pedido
              </h2>
            </div>
            <div className="p-4 space-y-3">
              {isEditing ? (
                <>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Estado</label>
                    <select
                      value={editedStatus}
                      onChange={(e) => setEditedStatus(e.target.value)}
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                      style={{ backgroundColor: 'white', color: '#1f2937' }}
                    >
                      <option value="pending">Pendiente</option>
                      <option value="processing">Procesando</option>
                      <option value="paid">Pagado</option>
                      <option value="shipped">Enviado</option>
                      <option value="delivered">Entregado</option>
                      <option value="cancelled">Cancelado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Pago</label>
                    <select
                      value={editedPaymentStatus}
                      onChange={(e) => setEditedPaymentStatus(e.target.value)}
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                      style={{ backgroundColor: 'white', color: '#1f2937' }}
                    >
                      <option value="pending">Pendiente</option>
                      <option value="approved">Aprobado</option>
                      <option value="rejected">Rechazado</option>
                    </select>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Estado</span>
                    {getStatusBadge(order.status)}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Pago</span>
                    {getPaymentBadge(order.payment_status)}
                  </div>
                </div>
              )}
              <div className="pt-2 border-t border-gray-100">
                <p className="text-xs text-gray-500 flex items-center gap-1.5">
                  <Calendar className="w-3 h-3" />
                  {formatDate(order.created_at)}
                </p>
              </div>
            </div>
          </div>

          {/* Cliente */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <User className="w-4 h-4 text-blue-500" />
                Cliente
              </h2>
            </div>
            <div className="p-4 space-y-2">
              <p className="font-medium text-gray-900 text-sm">{order.profiles?.full_name || 'Cliente'}</p>
              <a href={`mailto:${order.profiles?.email}`} className="text-sm text-gray-500 hover:text-blue-600 flex items-center gap-2 break-all">
                <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="break-all">{order.profiles?.email}</span>
              </a>
              {order.profiles?.phone && (
                <a href={`tel:${order.profiles?.phone}`} className="text-sm text-gray-500 hover:text-blue-600 flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5" />
                  {order.profiles?.phone}
                </a>
              )}
            </div>
          </div>

          {/* Envío */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-500" />
                Envío
              </h2>
            </div>
            <div className="p-4">
              <p className="text-sm text-gray-700">{order.shipping_address}</p>
              <p className="text-xs text-gray-500 mt-1">
                {order.shipping_city}, CP {order.shipping_postal_code}
              </p>
            </div>
          </div>

          {/* Pago */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-blue-500" />
                Método de pago
              </h2>
            </div>
            <div className="p-4">
              <p className="text-sm text-gray-700 capitalize">
                {order.payment_method === 'transferencia' ? 'Transferencia bancaria' :
                 order.payment_method === 'mercadopago' ? 'Mercado Pago' : order.payment_method}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}