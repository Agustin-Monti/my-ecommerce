'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import CheckoutSteps from '@/components/checkout/CheckoutSteps'
import CheckoutForm from '@/components/checkout/CheckoutForm'
import PaymentMethods from '@/components/checkout/PaymentMethods'
import OrderSummary from '@/components/checkout/OrderSummary'
import TransferenciaInfo from '@/components/checkout/TransferenciaInfo'
import { useCartStore } from '@/store/cart'
import { useUser } from '@/hooks/useUser'
import { CheckoutFormData } from '@/lib/validations/checkout'
import { ArrowLeft, Loader2 } from 'lucide-react'

export default function CheckoutPage() {
  const [step, setStep] = useState<'cart' | 'shipping' | 'payment' | 'confirmation'>('shipping')
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)
  const [checkoutData, setCheckoutData] = useState<CheckoutFormData | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [orderCreated, setOrderCreated] = useState(false)
  
  const { items, isLoading, loadUserCart, totalPrice } = useCartStore()
  const { user, loading: userLoading } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (user && !isInitialized) {
      console.log('🔄 Inicializando carrito...')
      loadUserCart(user.id).then(() => {
        setIsInitialized(true)
      })
    }
  }, [user, loadUserCart, isInitialized])

  useEffect(() => {
    if (isInitialized && !userLoading && !orderCreated) {
      if (items.length === 0) {
        router.push('/cart')
      }
    }
  }, [items, isInitialized, userLoading, router])

  const handleShippingSubmit = (data: CheckoutFormData) => {
    console.log('✅ Formulario de envío válido:', data)
    setCheckoutData(data)
    setStep('payment')
  }

  const handlePaymentSelect = (methodId: string) => {
    setSelectedPayment(methodId)
  }

  const handleProcessPayment = async () => {
    if (!selectedPayment) return

    setIsProcessing(true)

    if (selectedPayment === 'mercadopago') {
      try {
        const response = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: items,
            userData: checkoutData,
            total: totalPrice()
          })
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Error al procesar el pago');
        }

        // Redirigir a Mercado Pago
        window.location.href = result.initPoint;

      } catch (error) {
        console.error('Error:', error);
        alert('Error al procesar el pago. Por favor, intentá de nuevo.');
        setIsProcessing(false);
      }
    } else if (selectedPayment === 'transferencia') {
      // Para transferencia, solo avanzamos al siguiente paso
      setStep('payment') // Esto muestra TransferenciaInfo
      setIsProcessing(false)
    }
  }

  const handleOrderCreated = () => {
    setOrderCreated(true) // 👈 Marcar que ya se creó la orden
  }

  const handleBackToMethods = () => {
    setSelectedPayment(null)
  }

  const handleBackToShipping = () => {
    setStep('shipping')
    setSelectedPayment(null)
  }

  if (userLoading || isLoading || !isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando tu carrito...</p>
        </div>
      </div>
    )
  }

  if (!orderCreated && items.length === 0) { // 👈 Condición modificada
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <CheckoutSteps currentStep={step} />

        <div className="grid lg:grid-cols-3 gap-8 mt-8">
          <div className="lg:col-span-2 space-y-6">
            {step === 'shipping' && (
              <CheckoutForm onSubmit={handleShippingSubmit} />
            )}
            
            {step === 'payment' && !selectedPayment && (
              <>
                <PaymentMethods 
                  onSelect={handlePaymentSelect}
                />
                
                <button
                  onClick={handleBackToShipping}
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver a datos de envío</span>
                </button>
              </>
            )}

            {step === 'payment' && selectedPayment === 'mercadopago' && (
              <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
                <h2 className="text-lg font-semibold text-gray-900">
                  Confirmar pago con Mercado Pago
                </h2>
                <p className="text-gray-600">
                  Serás redirigido al sitio de Mercado Pago para completar el pago de forma segura.
                </p>
                
                <div className="flex gap-4">
                  <button
                    onClick={handleBackToMethods}
                    className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                    disabled={isProcessing}
                  >
                    Elegir otro método
                  </button>
                  <button
                    onClick={handleProcessPayment}
                    disabled={isProcessing}
                    className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Procesando...
                      </>
                    ) : (
                      'Continuar con Mercado Pago'
                    )}
                  </button>
                </div>
              </div>
            )}

            {step === 'payment' && selectedPayment === 'transferencia' && (
              <div className="space-y-4">
                <TransferenciaInfo 
                  total={totalPrice()} 
                  orderId={`ORD-${Date.now()}`}
                  checkoutData={checkoutData}
                  onOrderCreated={handleOrderCreated} 
                />
                
                <div className="flex gap-4">
                  <button
                    onClick={handleBackToMethods}
                    className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                  >
                    Elegir otro método
                  </button>
                  <button
                    onClick={handleBackToShipping}
                    className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                  >
                    Modificar envío
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <OrderSummary />
          </div>
        </div>

        
      </div>
    </div>
  )
}