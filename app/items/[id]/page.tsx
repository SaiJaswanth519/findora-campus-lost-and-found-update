import { notFound, redirect } from 'next/navigation'
import { ItemDetails } from '@/components/item-details'
import { SiteHeader } from '@/components/site-header'
import { UUID_PATTERN } from '@/lib/items'
import { getActiveCommunities, getCurrentUser, getItem } from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

type ItemPageProps = {
  params: Promise<{ id: string }>
}

export default async function ItemPage({ params }: ItemPageProps) {
  const { id } = await params
  if (!UUID_PATTERN.test(id)) notFound()

  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) {
    redirect(`/auth/login?next=${encodeURIComponent(`/items/${id}`)}`)
  }

  const item = await getItem(supabase, id)
  if (!item) notFound()

  const communities = await getActiveCommunities(supabase)
  const community = communities.find((candidate) => candidate.id === item.community_id)

  return (
    <>
      <SiteHeader communityName={community?.name ?? null} signedIn />
      <ItemDetails item={item} isOwner={item.user_id === user.id} />
    </>
  )
}
