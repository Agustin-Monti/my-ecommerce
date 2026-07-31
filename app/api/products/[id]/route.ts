// import { NextResponse } from 'next/server'
// import { createClient } from '@/lib/supabase/server'

// export async function GET(
//   request: Request,
//   { params }: { params: { id: string } }
// ) {
//   try {
//     const supabase = createClient()
    
//     const { data: product, error } = await supabase
//       .from('products')
//       .select('*')
//       .eq('id', params.id)
//       .single()
    
//     if (error) throw error
    
//     return NextResponse.json(product)
//   } catch (error) {
//     return NextResponse.json(
//       { error: 'Error fetching product' },
//       { status: 500 }
//     )
//   }
// }