import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AppFrame } from '@/components/app-frame'
import { ItemCard } from '@/components/item-card'
import { buttonVariants } from '@/components/ui/button'
import {
  getActiveCommunities,
  getCurrentUser,
  getProfileCommunityId,
  getSavedItems,
} from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

export default async function SavedItemsPage() {
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) redirect('/auth/login?next=/saved')

  const [communities, communityId, items] = await Promise.all([
    getActiveCommunities(supabase),
    getProfileCommunityId(supabase, user.id),
    getSavedItems(supabase, user.id),
  ])
  const community = communities.find((candidate) => candidate.id === communityId)

  return (
    <AppFrame communityName={community?.name ?? null}>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-col gap-2">
          <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">Your list</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Saved items</h1>
          <p className="text-muted-foreground">
            Posts you saved for quick access. Open a post to remove it from your saved items.
          </p>
        </header>

        {items.length > 0 ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <li key={item.id} className="flex">
                <ItemCard item={item} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-border p-6">
            <p className="text-sm text-muted-foreground">
              You have not saved any posts yet. Save a post to find it here later.
            </p>
            <Link href="/explore" className={buttonVariants({ variant: 'outline' })}>
              Explore posts
            </Link>
          </div>
        )}
      </main>
    </AppFrame>
  )
}
