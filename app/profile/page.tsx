import { redirect } from 'next/navigation'
import { AppFrame } from '@/components/app-frame'
import { ProfileDashboard, type ProfileStats } from '@/components/profile-dashboard'
import { ProfileForm } from '@/components/profile-form'
import {
  getActiveCommunities,
  getCurrentUser,
  getProfile,
  getRecentlyViewedItems,
  getSavedItemCount,
  getUserItems,
} from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

const RECENTLY_VIEWED_LIMIT = 6

type ProfilePageProps = {
  searchParams: Promise<{ status?: string }>
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const { status } = await searchParams

  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) redirect('/auth/login?next=/profile')

  const [communities, profile, items, savedCount, recentlyViewed] = await Promise.all([
    getActiveCommunities(supabase),
    getProfile(supabase, user.id),
    getUserItems(supabase, user.id),
    getSavedItemCount(supabase, user.id),
    getRecentlyViewedItems(supabase, user.id, RECENTLY_VIEWED_LIMIT),
  ])
  const campusName =
    communities.find((community) => community.id === profile?.community_id)?.name ?? null

  const stats: ProfileStats = {
    total: items.length,
    lost: items.filter((item) => item.kind === 'lost').length,
    found: items.filter((item) => item.kind === 'found').length,
    resolved: items.filter((item) => item.status === 'resolved').length,
    saved: savedCount,
  }
  const displayName = profile?.full_name || user.email || 'Your account'

  return (
    <AppFrame communityName={campusName}>
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-12 px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-col gap-2">
          <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">Your account</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{displayName}</h1>
          <p className="text-muted-foreground">
            Your phone number is never shown publicly unless you turn sharing on.
          </p>
        </header>

        <ProfileDashboard stats={stats} recentlyViewed={recentlyViewed} />

        <section id="settings" aria-labelledby="settings-title" className="flex flex-col gap-6">
          <h2 id="settings-title" className="text-2xl font-bold tracking-tight">
            Settings
          </h2>
          <ProfileForm
            email={user.email ?? ''}
            fullName={profile?.full_name ?? ''}
            phone={profile?.phone ?? ''}
            sharePhone={profile?.share_phone ?? false}
            campusName={campusName}
            status={status}
          />
        </section>
      </main>
    </AppFrame>
  )
}
