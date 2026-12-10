import Link from 'next/link'
import { redirect } from 'next/navigation'
import { CampusOnboarding } from '@/components/campus-onboarding'
import { CommunitySwitcher } from '@/components/community-switcher'
import { ItemCard } from '@/components/item-card'
import { SiteHeader } from '@/components/site-header'
import { buttonVariants } from '@/components/ui/button'
import {
  getActiveCommunities,
  getCommunityItems,
  getCurrentUser,
  getProfileCommunityId,
} from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

const RECENT_POST_LIMIT = 6

export default async function CommunityPage() {
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) redirect('/auth/login?next=/community')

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
  const openCount = items.filter((item) => item.status === 'open').length
  const recentItems = items.slice(0, RECENT_POST_LIMIT)

  return (
    <>
      <SiteHeader communityName={community.name} signedIn />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-8 sm:px-6 sm:py-12">
        <section
          aria-labelledby="community-title"
          className="flex flex-col gap-6 rounded-3xl border border-border bg-card p-6 sm:p-8"
        >
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">Your campus</p>
            <h1 id="community-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
              {community.name}
            </h1>
            <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
              {community.kind}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-4 sm:max-w-md">
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Total posts</dt>
              <dd className="text-2xl font-bold">{items.length}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Open posts</dt>
              <dd className="text-2xl font-bold">{openCount}</dd>
            </div>
          </dl>

          <CommunitySwitcher communities={communities} currentId={community.id} />
        </section>

        <section aria-labelledby="recent-posts-title" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="recent-posts-title" className="text-2xl font-bold tracking-tight">
              Recent posts
            </h2>
            <Link href="/explore" className={buttonVariants({ variant: 'outline' })}>
              Browse all posts
            </Link>
          </div>

          {recentItems.length > 0 ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recentItems.map((item) => (
                <li key={item.id} className="flex">
                  <ItemCard item={item} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
              No posts in {community.name} yet.
            </p>
          )}
        </section>
      </main>
    </>
  )
}
