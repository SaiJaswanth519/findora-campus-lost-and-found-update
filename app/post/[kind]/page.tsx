import { notFound, redirect } from 'next/navigation'
import { PostItemForm } from '@/components/post-item-form'
import { SiteHeader } from '@/components/site-header'
import { isItemKind } from '@/lib/items'
import {
  getActiveCommunities,
  getCurrentUser,
  getProfileCommunityId,
} from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

type PostItemPageProps = {
  params: Promise<{ kind: string }>
}

export default async function PostItemPage({ params }: PostItemPageProps) {
  const { kind } = await params
  if (!isItemKind(kind)) notFound()

  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) {
    redirect(`/auth/login?next=${encodeURIComponent(`/post/${kind}`)}`)
  }

  const [communities, communityId] = await Promise.all([
    getActiveCommunities(supabase),
    getProfileCommunityId(supabase, user.id),
  ])
  const community = communities.find((candidate) => candidate.id === communityId)
  if (!community) redirect('/')

  return (
    <>
      <SiteHeader communityName={community.name} signedIn />
      <PostItemForm kind={kind} communityName={community.name} />
    </>
  )
}
