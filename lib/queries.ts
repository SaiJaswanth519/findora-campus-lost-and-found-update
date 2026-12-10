import {
  ITEM_COLUMNS,
  ITEM_IMAGE_BUCKET,
  type Community,
  type Item,
  type ItemWithImage,
} from '@/lib/items'
import { createClient } from '@/lib/supabase/server'

export type ServerSupabase = Awaited<ReturnType<typeof createClient>>

const SIGNED_IMAGE_URL_TTL_SECONDS = 60 * 60

export async function getCurrentUser(supabase: ServerSupabase) {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}

export async function getActiveCommunities(
  supabase: ServerSupabase,
): Promise<Community[]> {
  const { data, error } = await supabase
    .from('communities')
    .select('id, slug, name, kind')
    .eq('is_active', true)
    .order('name')

  if (error) throw new Error('Could not load campuses.')
  return data ?? []
}

export async function getProfileCommunityId(
  supabase: ServerSupabase,
  userId: string,
): Promise<string | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('community_id')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw new Error('Could not load your profile.')
  return data?.community_id ?? null
}

async function attachImageUrls(
  supabase: ServerSupabase,
  items: Item[],
): Promise<ItemWithImage[]> {
  const imagePaths = items.flatMap((item) =>
    item.image_path ? [item.image_path] : [],
  )
  const imageUrlByPath = new Map<string, string>()

  if (imagePaths.length > 0) {
    const { data, error } = await supabase.storage
      .from(ITEM_IMAGE_BUCKET)
      .createSignedUrls(imagePaths, SIGNED_IMAGE_URL_TTL_SECONDS)
    if (error) throw new Error('Could not load item photos.')

    for (const entry of data ?? []) {
      if (entry.path && entry.signedUrl) {
        imageUrlByPath.set(entry.path, entry.signedUrl)
      }
    }
  }

  return items.map((item) => ({
    ...item,
    image_url: item.image_path
      ? (imageUrlByPath.get(item.image_path) ?? null)
      : null,
  }))
}

export async function getCommunityItems(
  supabase: ServerSupabase,
  communityId: string,
): Promise<ItemWithImage[]> {
  const { data, error } = await supabase
    .from('items')
    .select(ITEM_COLUMNS)
    .eq('community_id', communityId)
    .order('created_at', { ascending: false })
    .limit(200)

  if (error) throw new Error('Could not load items.')
  return attachImageUrls(supabase, (data ?? []) as unknown as Item[])
}

export async function getItem(
  supabase: ServerSupabase,
  itemId: string,
): Promise<ItemWithImage | null> {
  const { data, error } = await supabase
    .from('items')
    .select(ITEM_COLUMNS)
    .eq('id', itemId)
    .maybeSingle()

  if (error) throw new Error('Could not load this item.')
  if (!data) return null

  const [item] = await attachImageUrls(supabase, [data as unknown as Item])
  return item
}

export async function getUserItems(
  supabase: ServerSupabase,
  userId: string,
): Promise<ItemWithImage[]> {
  const { data, error } = await supabase
    .from('items')
    .select(ITEM_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(200)

  if (error) throw new Error('Could not load your posts.')
  return attachImageUrls(supabase, (data ?? []) as unknown as Item[])
}

export type OwnProfile = {
  community_id: string | null
  full_name: string | null
  phone: string | null
  share_phone: boolean
}

export async function getProfile(
  supabase: ServerSupabase,
  userId: string,
): Promise<OwnProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('community_id, full_name, phone, share_phone')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw new Error('Could not load your profile.')
  return data as OwnProfile | null
}

export async function getItemContact(
  supabase: ServerSupabase,
  itemId: string,
): Promise<string | null> {
  const { data, error } = await supabase.rpc('get_item_contact', {
    p_item_id: itemId,
  })

  if (error) throw new Error('Could not load contact details.')
  return typeof data === 'string' && data.trim() !== '' ? data : null
}

export type ItemSearchFilters = {
  communityId: string | null
  kind: string | null
  category: string | null
  query: string
  location: string
  sinceDate: string | null
  sort: 'newest' | 'oldest'
}

export function sanitizeSearchText(value: string): string {
  return value
    .replace(/[^\p{L}\p{N} -]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
}

export async function searchItems(
  supabase: ServerSupabase,
  filters: ItemSearchFilters,
): Promise<ItemWithImage[]> {
  let query = supabase.from('items').select(ITEM_COLUMNS)

  if (filters.communityId) query = query.eq('community_id', filters.communityId)
  if (filters.kind) query = query.eq('kind', filters.kind)
  if (filters.category) query = query.eq('category', filters.category)
  if (filters.sinceDate) query = query.gte('item_date', filters.sinceDate)

  const term = sanitizeSearchText(filters.query)
  if (term) query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%`)

  const place = sanitizeSearchText(filters.location)
  if (place) query = query.ilike('location_name', `%${place}%`)

  const { data, error } = await query
    .order('created_at', { ascending: filters.sort === 'oldest' })
    .limit(100)

  if (error) throw new Error('Could not search items.')
  return attachImageUrls(supabase, (data ?? []) as unknown as Item[])
}

export async function getSavedItems(
  supabase: ServerSupabase,
  userId: string,
): Promise<ItemWithImage[]> {
  const { data, error } = await supabase
    .from('saved_items')
    .select(`created_at, items!inner(${ITEM_COLUMNS})`)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(200)

  if (error) throw new Error('Could not load saved items.')
  const items = ((data ?? []) as unknown as { items: Item }[]).map((row) => row.items)
  return attachImageUrls(supabase, items)
}

export async function getSavedItemCount(
  supabase: ServerSupabase,
  userId: string,
): Promise<number> {
  const { count, error } = await supabase
    .from('saved_items')
    .select('item_id', { count: 'exact', head: true })
    .eq('user_id', userId)

  if (error) throw new Error('Could not load saved items.')
  return count ?? 0
}

export async function isItemSaved(
  supabase: ServerSupabase,
  userId: string,
  itemId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from('saved_items')
    .select('item_id')
    .eq('user_id', userId)
    .eq('item_id', itemId)
    .maybeSingle()

  if (error) throw new Error('Could not load saved state.')
  return data !== null
}

export async function recordItemView(
  supabase: ServerSupabase,
  userId: string,
  itemId: string,
): Promise<void> {
  await supabase.from('item_views').upsert(
    { user_id: userId, item_id: itemId, viewed_at: new Date().toISOString() },
    { onConflict: 'user_id,item_id' },
  )
}

export async function getRecentlyViewedItems(
  supabase: ServerSupabase,
  userId: string,
  limit: number,
): Promise<ItemWithImage[]> {
  const { data, error } = await supabase
    .from('item_views')
    .select(`viewed_at, items!inner(${ITEM_COLUMNS})`)
    .eq('user_id', userId)
    .order('viewed_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error('Could not load recently viewed items.')
  const items = ((data ?? []) as unknown as { items: Item }[]).map((row) => row.items)
  return attachImageUrls(supabase, items)
}

export type NotificationRow = {
  id: string
  kind: 'new_item' | 'item_saved' | 'item_resolved'
  message: string
  item_id: string | null
  read_at: string | null
  created_at: string
}

export async function getNotifications(
  supabase: ServerSupabase,
  userId: string,
): Promise<NotificationRow[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('id, kind, message, item_id, read_at, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100)

  if (error) throw new Error('Could not load notifications.')
  return (data ?? []) as NotificationRow[]
}

export async function getUnreadNotificationCount(
  supabase: ServerSupabase,
  userId: string,
): Promise<number> {
  const { count, error } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .is('read_at', null)

  if (error) return 0
  return count ?? 0
}
