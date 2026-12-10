import { redirect } from 'next/navigation'
import { CampusOnboarding } from '@/components/campus-onboarding'
import { ItemFeed } from '@/components/item-feed'
import { SiteHeader } from '@/components/site-header'
import {
  getActiveCommunities,
  getCommunityItems,
  getCurrentUser,
  getProfileCommunityId,
} from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

export default async function ExplorePage() {
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) redirect('/auth/login?next=/explore')

  const [communities, communityId] = await Promise.all([
    getActiveCommunities(supabase),
    getProfileCommunityId(supabase, user.id),
  ])
  const community = communities.find((candidate) => candidate.id === communityId)

  if (!community) {
    return (
      <>
        <SiteHeader communityName={null} signedIn />
        <CampusOnboarding communities={communities} />
      </>
    )
  }

  const items = await getCommunityItems(supabase, community.id)

  return (
    <>
      <SiteHeader communityName={community.name} signedIn />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
        <ItemFeed items={items} communityName={community.name} />
      </main>
    </>
  )
}
