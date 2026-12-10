import { notFound, redirect } from 'next/navigation'
import { ItemDetails } from '@/components/item-details'
import { SiteHeader } from '@/components/site-header'
import { UUID_PATTERN } from '@/lib/items'
import {
  getActiveCommunities,
  getCurrentUser,
  getItem,
  getItemContact,
} from '@/lib/queries'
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

  const isOwner = item.user_id === user.id
  const [communities, contactPhone] = await Promise.all([
    getActiveCommunities(supabase),
    isOwner ? Promise.resolve(null) : getItemContact(supabase, item.id),
  ])
  const community = communities.find((candidate) => candidate.id === item.community_id)

  return (
    <>
      <SiteHeader communityName={community?.name ?? null} signedIn />
      <ItemDetails item={item} isOwner={isOwner} contactPhone={contactPhone} />
    </>
  )
}
