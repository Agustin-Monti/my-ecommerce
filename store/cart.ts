import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CartItem } from '@/types'
import { createClient } from '@/lib/supabase/client'

interface CartStore {
  items: CartItem[]
  isLoading: boolean
  isSyncing: boolean
  lastSynced: number | null
  addItem: (item: CartItem) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  loadUserCart: (userId: string) => Promise<void>
  syncWithSupabase: (userId: string) => Promise<void>
  totalItems: () => number
  totalPrice: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,
      isSyncing: false,
      lastSynced: null,

      addItem: (item) => {
        const currentItems = get().items
        const existingItem = currentItems.find(i => i.product_id === item.product_id)
        
        let newItems
        if (existingItem) {
          newItems = currentItems.map(i =>
            i.product_id === item.product_id
              ? { ...i, quantity: i.quantity + item.quantity }
              : i
          )
        } else {
          newItems = [...currentItems, item]
        }
        
        set({ items: newItems })
      },
      
      removeItem: (productId) => {
        const newItems = get().items.filter(i => i.product_id !== productId)
        set({ items: newItems })
      },
      
      updateQuantity: (productId, quantity) => {
        const newItems = get().items.map(i =>
          i.product_id === productId ? { ...i, quantity } : i
        )
        set({ items: newItems })
      },
      
      clearCart: () => set({ items: [] }),

      loadUserCart: async (userId: string) => {
        // Evitar cargas múltiples simultáneas
        if (get().isLoading) return
        
        set({ isLoading: true })
        const supabase = createClient()
        
        try {
          console.log('🔄 Cargando carrito desde Supabase...')
          
          const { data, error } = await supabase
            .from('cart_items')
            .select(`
              product_id,
              quantity,
              products (
                id,
                name,
                price,
                image_urls,
                images:product_images (
                  image_url,
                  is_primary
                )
              )
            `)
            .eq('user_id', userId)

          if (error) throw error

          if (data && data.length > 0) {
            const cartItems: CartItem[] = data.map((item: any) => {
              const product = item.products
              const primaryImage = product.images?.find((img: any) => img.is_primary)
              const imageUrl = primaryImage?.image_url || product.image_urls?.[0]

              return {
                product_id: product.id,
                name: product.name,
                price: Number(product.price),
                quantity: item.quantity,
                image_url: imageUrl
              }
            })

            console.log('✅ Carrito cargado:', cartItems.length, 'items')
            set({ 
              items: cartItems,
              lastSynced: Date.now() 
            })
          } else {
            console.log('ℹ️ No hay items en el carrito de Supabase')
            // NO vaciamos el carrito local, solo actualizamos lastSynced
            set({ lastSynced: Date.now() })
          }
        } catch (error) {
          console.error('❌ Error loading user cart:', error)
        } finally {
          set({ isLoading: false })
        }
      },

      syncWithSupabase: async (userId: string) => {
        if (get().isSyncing) return
        
        set({ isSyncing: true })
        // Es importante obtener un cliente fresco que herede el contexto de la solicitud
        const supabase = createClient() 
        const items = get().items
        
        try {
          // 👇 Verificar que tenemos una sesión activa antes de operar
          const { data: { session } } = await supabase.auth.getSession()
          if (!session) {
            console.log('⚠️ No hay sesión activa, no se puede sincronizar')
            return
          }

          console.log('🔄 Sincronizando carrito con Supabase...')
          
          if (items.length > 0) {
            // Eliminar items existentes del usuario
            const { error: deleteError } = await supabase
              .from('cart_items')
              .delete()
              .eq('user_id', userId)

            if (deleteError) throw deleteError

            // Insertar items actuales
            const cartItems = items.map(item => ({
              user_id: userId,
              product_id: item.product_id,
              quantity: item.quantity
            }))

            const { error: insertError } = await supabase
              .from('cart_items')
              .insert(cartItems)

            if (insertError) throw insertError
            
            console.log('✅ Carrito sincronizado:', items.length, 'items')
          } else {
            // Si no hay items, eliminar todos
            await supabase
              .from('cart_items')
              .delete()
              .eq('user_id', userId)
          }
          
          set({ lastSynced: Date.now() })
          
        } catch (error) {
          console.error('❌ Error syncing cart:', error)
          // Podrías mostrar un mensaje más amigable al usuario aquí
        } finally {
          set({ isSyncing: false })
        }
      },

      totalItems: () => {
        return get().items.reduce((acc, item) => acc + item.quantity, 0)
      },
      
      totalPrice: () => {
        return get().items.reduce((acc, item) => acc + (item.price * item.quantity), 0)
      },
    }),
    {
      name: 'cart-storage',
      // Solo persistir items, no los estados de carga
      partialize: (state) => ({ items: state.items }),
    }
  )
)