import { redirect } from 'next/navigation'
import { ProfileForm } from '@/components/profile-form'
import { SiteHeader } from '@/components/site-header'
import { getActiveCommunities, getCurrentUser, getProfile } from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

type ProfilePageProps = {
  searchParams: Promise<{ status?: string }>
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const { status } = await searchParams

  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) redirect('/auth/login?next=/profile')

  const [communities, profile] = await Promise.all([
    getActiveCommunities(supabase),
    getProfile(supabase, user.id),
  ])
  const campusName =
    communities.find((community) => community.id === profile?.community_id)?.name ?? null

  return (
    <>
      <SiteHeader communityName={campusName} signedIn />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-col gap-2">
          <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">Your account</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Profile</h1>
          <p className="text-muted-foreground">
            Your phone number is never shown publicly unless you turn sharing on.
          </p>
        </header>
        <ProfileForm
          email={user.email ?? ''}
          phone={profile?.phone ?? ''}
          sharePhone={profile?.share_phone ?? false}
          campusName={campusName}
          status={status}
        />
      </main>
    </>
  )
}
