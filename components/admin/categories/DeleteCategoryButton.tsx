'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { deleteCategory } from './CategoryActions'
import ConfirmModal from '@/components/ui/ConfirmModal'
import AlertModal from '@/components/ui/AlertModal'

interface DeleteCategoryButtonProps {
  id: string
  productCount: number
}

export default function DeleteCategoryButton({ id, productCount }: DeleteCategoryButtonProps) {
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
      const result = await deleteCategory(id)
      
      if (result.success) {
        setAlertConfig({
          title: '¡Eliminado!',
          message: 'La categoría se eliminó correctamente',
          type: 'success'
        })
        setShowAlertModal(true)
        router.refresh()
      } else {
        setAlertConfig({
          title: 'Error',
          message: result.error || 'Error al eliminar la categoría',
          type: 'error'
        })
        setShowAlertModal(true)
      }
    } catch (error) {
      console.error('Error:', error)
      setAlertConfig({
        title: 'Error',
        message: 'Error al eliminar la categoría',
        type: 'error'
      })
      setShowAlertModal(true)
    }
  }

  const handleClick = () => {
    // Verificar si tiene productos
    if (productCount > 0) {
      setAlertConfig({
        title: 'No se puede eliminar',
        message: `La categoría tiene ${productCount} producto${productCount > 1 ? 's' : ''} asociado${productCount > 1 ? 's' : ''}. Primero debes reasignar o eliminar esos productos.`,
        type: 'warning'
      })
      setShowAlertModal(true)
      return
    }

    setShowConfirmModal(true)
  }

  return (
    <>
      <button
        onClick={handleClick}
        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        title="Eliminar"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      {/* Modal de confirmación */}
      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleDelete}
        title="Eliminar categoría"
        message={`¿Estás seguro de eliminar esta categoría? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
      />

      {/* Modal de alerta (éxito/error) */}
      <AlertModal
        isOpen={showAlertModal}
        onClose={() => setShowAlertModal(false)}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        autoClose={alertConfig.type === 'success' ? 2000 : 4000}
      />
    </>
  )
}