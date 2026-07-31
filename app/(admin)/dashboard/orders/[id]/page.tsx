import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import OrderDetails from '@/components/admin/orders/OrderDetails'
import { Order } from '@/types'

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  
  // Obtener el pedido con todos sus detalles
  const { data: order, error } = await supabase
    .from('orders')
    .select(`
      *,
      profiles (
        id,
        full_name,
        email,
        phone,
        address,
        city,
        provincia,
        postal_code
      ),
      order_items (
        id,
        product_id,
        product_name,
        product_price,
        quantity,
        subtotal,
        products (
          images:product_images (
            image_url,
            is_primary
          )
        )
      )
    `)
    .eq('id', id)
    .single()

  if (error || !order) {
    notFound()
  }

  return (
    <div>
      <OrderDetails order={order} />
    </div>
  )
}