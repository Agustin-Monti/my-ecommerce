'use client'

import { ShoppingCart, User, CreditCard, Check } from 'lucide-react'

interface CheckoutStepsProps {
  currentStep: 'cart' | 'shipping' | 'payment' | 'confirmation'
}

export default function CheckoutSteps({ currentStep }: CheckoutStepsProps) {
  const steps = [
    { id: 'cart', name: 'Carrito', icon: ShoppingCart },
    { id: 'shipping', name: 'Envío', icon: User },
    { id: 'payment', name: 'Pago', icon: CreditCard },
    { id: 'confirmation', name: 'Confirmación', icon: Check },
  ]

  const getStepStatus = (stepId: string) => {
    const stepOrder = ['cart', 'shipping', 'payment', 'confirmation']
    const currentIndex = stepOrder.indexOf(currentStep)
    const stepIndex = stepOrder.indexOf(stepId)

    if (stepIndex < currentIndex) return 'completed'
    if (stepIndex === currentIndex) return 'current'
    return 'pending'
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between max-w-3xl mx-auto">
        {steps.map((step, index) => {
          const status = getStepStatus(step.id)
          const Icon = step.icon

          return (
            <div key={step.id} className="flex-1 relative">
              {/* Línea conectora */}
              {index < steps.length - 1 && (
                <div 
                  className={`absolute top-5 left-1/2 w-full h-0.5 transition-colors duration-300 ${
                    status === 'completed' ? 'bg-blue-600' : 'bg-gray-200'
                  }`} 
                />
              )}

              <div className="relative flex flex-col items-center">
                {/* Círculo con ícono */}
                <div 
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center z-10
                    transition-all duration-300
                    ${status === 'completed' ? 'bg-blue-600 text-white' : ''}
                    ${status === 'current' ? 'bg-blue-100 text-blue-600 border-2 border-blue-600' : ''}
                    ${status === 'pending' ? 'bg-gray-100 text-gray-400' : ''}
                  `}
                >
                  {status === 'completed' ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>

                {/* Nombre del paso */}
                <span 
                  className={`
                    text-sm font-medium mt-2 text-center
                    transition-colors duration-300
                    ${status === 'completed' ? 'text-blue-600' : ''}
                    ${status === 'current' ? 'text-blue-600' : ''}
                    ${status === 'pending' ? 'text-gray-400' : ''}
                  `}
                >
                  {step.name}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Información adicional del paso actual */}
      <div className="text-center mt-6">
        <p className="text-sm text-gray-600">
          {currentStep === 'cart' && 'Revisá los productos de tu carrito'}
          {currentStep === 'shipping' && 'Completá tus datos para el envío'}
          {currentStep === 'payment' && 'Elegí cómo querés pagar'}
          {currentStep === 'confirmation' && 'Confirmá tu compra'}
        </p>
      </div>
    </div>
  )
}