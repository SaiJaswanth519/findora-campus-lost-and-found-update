import { notFound, redirect } from 'next/navigation'
import { AppFrame } from '@/components/app-frame'
import { ItemDetails } from '@/components/item-details'
import { UUID_PATTERN } from '@/lib/items'
import {
  getActiveCommunities,
  getCurrentUser,
  getItem,
  getItemContact,
  isItemSaved,
  recordItemView,
} from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

type ItemPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ report?: string }>
}

export default async function ItemPage({ params, searchParams }: ItemPageProps) {
  const { id } = await params
  const { report } = await searchParams
  if (!UUID_PATTERN.test(id)) notFound()

  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) {
    redirect(`/auth/login?next=${encodeURIComponent(`/items/${id}`)}`)
  }

  const item = await getItem(supabase, id)
  if (!item) notFound()

  const isOwner = item.user_id === user.id
  const [communities, contactPhone, isSaved] = await Promise.all([
    getActiveCommunities(supabase),
    isOwner ? Promise.resolve(null) : getItemContact(supabase, item.id),
    isOwner ? Promise.resolve(false) : isItemSaved(supabase, user.id, item.id),
    recordItemView(supabase, user.id, item.id),
  ])
  const community = communities.find((candidate) => candidate.id === item.community_id)

  return (
    <AppFrame communityName={community?.name ?? null}>
      <ItemDetails
        item={item}
        isOwner={isOwner}
        contactPhone={contactPhone}
        isSaved={isSaved}
        reportStatus={report ?? null}
      />
    </AppFrame>
  )
}
