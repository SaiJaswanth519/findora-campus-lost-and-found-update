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
  phone: string | null
  share_phone: boolean
}

export async function getProfile(
  supabase: ServerSupabase,
  userId: string,
): Promise<OwnProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('community_id, phone, share_phone')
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
