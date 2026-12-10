import { CampusOnboarding } from '@/components/campus-onboarding'
import { CommunityOverview } from '@/components/community-overview'
import { HomeActions } from '@/components/home-actions'
import { ItemFeed } from '@/components/item-feed'
import { LandingHero } from '@/components/landing-hero'
import { SiteHeader } from '@/components/site-header'
import {
  getActiveCommunities,
  getCommunityItems,
  getCurrentUser,
  getProfileCommunityId,
} from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

export default async function HomePage() {
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)

  if (!user) {
    return (
      <>
        <SiteHeader communityName={null} signedIn={false} />
        <LandingHero />
      </>
    )
  }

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
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-8 sm:px-6 sm:py-12">
        <HomeActions communityName={community.name} />
        <CommunityOverview
          communities={communities}
          currentId={community.id}
          communityName={community.name}
          items={items}
        />
        <ItemFeed items={items} communityName={community.name} />
      </main>
    </>
  )
}
