// import { NextResponse } from 'next/server'
// import { createClient } from '@/lib/supabase/server'

// export async function GET() {
//   try {
//     const supabase = createClient()
    
//     const { data: products, error } = await supabase
//       .from('products')
//       .select('*')
//       .order('created_at', { ascending: false })
    
//     if (error) throw error
    
//     return NextResponse.json(products)
//   } catch (error) {
//     return NextResponse.json(
//       { error: 'Error fetching products' },
//       { status: 500 }
//     )
//   }
// }

// export async function POST(request: Request) {
//   try {
//     const supabase = createClient()
//     const body = await request.json()
    
//     const { data: product, error } = await supabase
//       .from('products')
//       .insert(body)
//       .select()
//       .single()
    
//     if (error) throw error
    
//     return NextResponse.json(product)
//   } catch (error) {
//     return NextResponse.json(
//       { error: 'Error creating product' },
//       { status: 500 }
//     )
//   }
// }