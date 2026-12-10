import Link from 'next/link'
import { redirect } from 'next/navigation'
import { PostSection } from '@/components/post-section'
import { SiteHeader } from '@/components/site-header'
import { buttonVariants } from '@/components/ui/button'
import {
  getActiveCommunities,
  getCurrentUser,
  getProfileCommunityId,
  getUserItems,
} from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

export default async function MyPostsPage() {
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) redirect('/auth/login?next=/my-posts')

  const [communities, communityId, items] = await Promise.all([
    getActiveCommunities(supabase),
    getProfileCommunityId(supabase, user.id),
    getUserItems(supabase, user.id),
  ])
  const community = communities.find((candidate) => candidate.id === communityId)
  const lostItems = items.filter((item) => item.kind === 'lost')
  const foundItems = items.filter((item) => item.kind === 'found')

  return (
    <>
      <SiteHeader communityName={community?.name ?? null} signedIn />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">Your activity</p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">My posts</h1>
            <p className="text-muted-foreground">
              Open a post to mark it resolved, edit its details, or delete it.
            </p>
          </div>
          <Link href="/post/lost" className={buttonVariants({ variant: 'outline' })}>
            New post
          </Link>
        </header>

        <PostSection
          id="lost-posts-title"
          title="Lost"
          items={lostItems}
          emptyMessage="You have not reported a lost item."
        />
        <PostSection
          id="found-posts-title"
          title="Found"
          items={foundItems}
          emptyMessage="You have not reported a found item."
        />
      </main>
    </>
  )
}
