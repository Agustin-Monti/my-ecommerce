export type FilterState = {
  category: string | null
  minPrice: number | null
  maxPrice: number | null
  inStock: boolean
  sortBy: 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc' | 'newest'
}

export type SortOption = {
  value: FilterState['sortBy']
  label: string
}

export const SORT_OPTIONS: SortOption[] = [
  { value: 'newest', label: 'Más recientes' },
  { value: 'name-asc', label: 'Nombre: A a Z' },
  { value: 'name-desc', label: 'Nombre: Z a A' },
  { value: 'price-asc', label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
]