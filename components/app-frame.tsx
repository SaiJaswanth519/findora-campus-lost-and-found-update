import { AppSidebar } from '@/components/app-sidebar'
import { MobileNav } from '@/components/mobile-nav'
import { SiteHeader } from '@/components/site-header'
import { getCurrentUser, getUnreadNotificationCount } from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

type AppFrameProps = {
  communityName: string | null
  children: React.ReactNode
}

export async function AppFrame({ communityName, children }: AppFrameProps) {
  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  const unreadCount = user ? await getUnreadNotificationCount(supabase, user.id) : 0

  return (
    <>
      <SiteHeader
        accountEmail={user?.email ?? (user ? '' : null)}
        communityName={communityName}
        unreadCount={unreadCount}
      />
      <div className="flex min-h-[calc(100dvh-3.5rem)]">
        {user ? <AppSidebar unreadCount={unreadCount} /> : null}
        <div className={`flex min-w-0 flex-1 flex-col ${user ? 'pb-24 md:pb-0' : ''}`}>
          {children}
        </div>
      </div>
      {user ? <MobileNav unreadCount={unreadCount} /> : null}
    </>
  )
}
