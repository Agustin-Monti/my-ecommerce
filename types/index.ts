export type Product = {
  id: string
  name: string
  description: string
  price: number
  original_price?: number  // Precio original (para mostrar descuento)
  discount?: number
  category_id: string  // Cambiado de 'category' a 'category_id'
  // Si quieres incluir la categoría anidada (opcional)
  categories?: {
    id: string
    name: string
    slug: string
  }
  images?: ProductImage[]
  stock_quantity: number
  rating?: number
  is_weekly_offer?: boolean  // 👈 NUEVO
  weekly_offer_expires_at?: string // 👈 NUEVO (opcional)
  created_at: string
  is_on_sale?: boolean
  sale_price?: number
  sale_percentage?: number
  sale_ends_at?: string
  is_flash_sale?: boolean
}

export type ProductImage = {
  id: string
  image_url: string
  alt_text?: string
  is_primary: boolean
  display_order: number
}

export type CartItem = {
  product_id: string
  name: string
  price: number
  quantity: number
  image_url?: string
}

export type Order = {
  id: string
  order_number: number
  user_id: string
  status: 'pending' | 'processing' | 'paid' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
  total_amount: number
  shipping_address?: string | null
  shipping_city?: string | null
  shipping_country?: string | null
  shipping_postal_code?: string | null
  payment_method?: string | null
  payment_status: 'pending' | 'approved' | 'rejected' | 'refunded'
  mercadopago_preference_id?: string | null
  mercadopago_payment_id?: string | null
  mercadopago_status_detail?: string | null
  created_at: string
  updated_at: string
  // Relación con perfil
  profiles?: {
    full_name: string
    email: string
  }
}

export type Profile = {
  id: string
  full_name?: string
  email: string
  address?: string
  phone?: string
  city?: string
  provincia?: string
  postal_code?: string
  created_at: string
  is_admin?: boolean
}