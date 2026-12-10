export const ITEM_KINDS = ['lost', 'found'] as const
export type ItemKind = (typeof ITEM_KINDS)[number]

export const CATEGORIES = [
  { value: 'wallet', label: 'Wallet' },
  { value: 'phone', label: 'Phone' },
  { value: 'keys', label: 'Keys' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'bag', label: 'Bag' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'id-card', label: 'ID card' },
  { value: 'books', label: 'Books' },
  { value: 'other', label: 'Other' },
] as const

export const CATEGORY_VALUES: readonly string[] = CATEGORIES.map(
  (category) => category.value,
)

export const ITEM_COLUMNS: string =
  'id, community_id, user_id, kind, title, description, category, item_date, image_path, location_name, latitude, longitude, status, created_at'

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export type ItemStatus = 'open' | 'resolved'

export type Community = {
  id: string
  slug: string
  name: string
  kind: string
}

export type Item = {
  id: string
  community_id: string
  user_id: string
  kind: ItemKind
  title: string
  description: string
  category: string
  item_date: string
  image_path: string | null
  location_name: string | null
  latitude: number | null
  longitude: number | null
  status: ItemStatus
  created_at: string
}

export function isItemKind(value: string): value is ItemKind {
  return (ITEM_KINDS as readonly string[]).includes(value)
}

export function categoryLabel(value: string): string {
  return CATEGORIES.find((category) => category.value === value)?.label ?? 'Other'
}

export function formatItemDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function itemImageUrl(imagePath: string): string {
  const encodedPath = imagePath.split('/').map(encodeURIComponent).join('/')
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/item-images/${encodedPath}`
}
