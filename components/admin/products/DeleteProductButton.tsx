'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { deleteProduct } from './ProductActions'
import ConfirmModal from '@/components/ui/ConfirmModal'
import AlertModal from '@/components/ui/AlertModal'

interface DeleteProductButtonProps {
  id: string
  productName: string
  imageCount?: number
  onSuccess?: () => void
}

export default function DeleteProductButton({ 
  id, 
  productName,
  imageCount = 0,
  onSuccess
}: DeleteProductButtonProps) {
  const router = useRouter()
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [showAlertModal, setShowAlertModal] = useState(false)
  const [alertConfig, setAlertConfig] = useState({
    title: '',
    message: '',
    type: 'info' as 'success' | 'error' | 'warning' | 'info'
  })

  const handleDelete = async () => {
    try {
      const result = await deleteProduct(id)
      
      if (result.success) {
        // Primero actualizamos los datos
        if (onSuccess) {
          onSuccess()
        }
        
        // Luego mostramos el modal de éxito
        setAlertConfig({
          title: '🎉 ¡Producto eliminado!',
          message: 'El producto y todas sus imágenes se eliminaron correctamente.',
          type: 'success'
        })
        setShowAlertModal(true)
        
        // ❌ ELIMINAMOS EL setTimeout CON router.refresh()
        // El modal se cerrará solo con su autoClose
      } else {
        setAlertConfig({
          title: '❌ Error',
          message: result.error || 'Error al eliminar el producto',
          type: 'error'
        })
        setShowAlertModal(true)
      }
    } catch (error) {
      console.error('Error:', error)
      setAlertConfig({
        title: '❌ Error',
        message: 'Error al eliminar el producto',
        type: 'error'
      })
      setShowAlertModal(true)
    }
  }

  const handleClick = () => {
    setShowConfirmModal(true)
  }

  const handleAlertClose = () => {
    setShowAlertModal(false)
    // Opcional: refrescar después de que el modal se cierre naturalmente
    router.refresh()
  }

  return (
    <>
      <button
        onClick={handleClick}
        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        title="Eliminar producto"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleDelete}
        title="Eliminar producto"
        message={`¿Estás seguro de eliminar "${productName}"? Esta acción también eliminará todas sus imágenes (${imageCount} imagen${imageCount !== 1 ? 'es' : ''}) de forma permanente.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
      />

      <AlertModal
        isOpen={showAlertModal}
        onClose={handleAlertClose}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        autoClose={6000} // 👈 4 segundos fijos
      />
    </>
  )
}