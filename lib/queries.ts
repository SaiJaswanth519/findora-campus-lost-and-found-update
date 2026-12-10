import { ITEM_COLUMNS, type Community, type Item } from '@/lib/items'
import { createClient } from '@/lib/supabase/server'

export type ServerSupabase = Awaited<ReturnType<typeof createClient>>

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

export async function getCommunityItems(
  supabase: ServerSupabase,
  communityId: string,
): Promise<Item[]> {
  const { data, error } = await supabase
    .from('items')
    .select(ITEM_COLUMNS)
    .eq('community_id', communityId)
    .order('created_at', { ascending: false })
    .limit(200)

  if (error) throw new Error('Could not load items.')
  return (data ?? []) as unknown as Item[]
}

export async function getItem(
  supabase: ServerSupabase,
  itemId: string,
): Promise<Item | null> {
  const { data, error } = await supabase
    .from('items')
    .select(ITEM_COLUMNS)
    .eq('id', itemId)
    .maybeSingle()

  if (error) throw new Error('Could not load this item.')
  return (data as unknown as Item | null) ?? null
}
