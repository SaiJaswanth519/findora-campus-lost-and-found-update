import { redirect } from 'next/navigation'
import { AppFrame } from '@/components/app-frame'
import { NotificationList } from '@/components/notification-list'
import {
  getActiveCommunities,
  getCurrentUser,
  getNotifications,
  getProfileCommunityId,
} from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

export default async function NotificationsPage() {
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) redirect('/auth/login?next=/notifications')

  const [communities, communityId, notifications] = await Promise.all([
    getActiveCommunities(supabase),
    getProfileCommunityId(supabase, user.id),
    getNotifications(supabase, user.id),
  ])
  const community = communities.find((candidate) => candidate.id === communityId)
  const unreadCount = notifications.filter((notification) => notification.read_at === null).length

  return (
    <AppFrame communityName={community?.name ?? null}>
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-col gap-2">
          <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">Updates</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Notifications</h1>
          <p className="text-muted-foreground">
            New campus posts, saves on your posts, and resolved items you follow.
          </p>
        </header>

        <NotificationList notifications={notifications} unreadCount={unreadCount} />
      </main>
    </AppFrame>
  )
}
