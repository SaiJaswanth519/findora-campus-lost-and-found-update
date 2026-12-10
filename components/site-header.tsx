import { Bell, MapPin } from 'lucide-react'
import Link from 'next/link'
import { signOutAction } from '@/app/actions'
import { Button, buttonVariants } from '@/components/ui/button'

type SiteHeaderProps = {
  accountEmail: string | null
  communityName: string | null
  unreadCount: number
}

export function SiteHeader({ accountEmail, communityName, unreadCount }: SiteHeaderProps) {
  const signedIn = accountEmail !== null
  const accountInitial = accountEmail?.charAt(0) ?? ''

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="flex h-14 w-full items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-[0_0_24px_-6px_color-mix(in_oklab,var(--primary)_80%,transparent)]">
            <MapPin aria-hidden="true" className="size-4" strokeWidth={2.5} />
          </span>
          FINDORA
        </Link>

        <div className="flex min-w-0 items-center gap-3">
          {communityName ? (
            <p className="hidden items-center gap-2 truncate rounded-full border border-border bg-card px-3 py-1 font-mono text-xs tracking-wider text-muted-foreground uppercase sm:inline-flex">
              <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              <span className="truncate">{communityName}</span>
            </p>
          ) : null}

          {signedIn ? (
            <>
              <Link
                href="/notifications"
                aria-label={
                  unreadCount > 0
                    ? `Notifications, ${unreadCount} unread`
                    : 'Notifications'
                }
                className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Bell aria-hidden="true" className="size-4" />
                {unreadCount > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-1 rounded-full bg-primary px-1.5 font-mono text-[10px] leading-4 font-semibold text-primary-foreground"
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                ) : null}
              </Link>

              <details className="relative">
                <summary
                  aria-label="Account menu"
                  className="flex size-9 cursor-pointer list-none items-center justify-center rounded-full border border-border bg-card font-mono text-xs font-semibold text-foreground uppercase transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden"
                >
                  {accountInitial}
                </summary>
                <div className="absolute right-0 z-50 mt-2 flex w-60 flex-col gap-1 rounded-2xl border border-border bg-card p-2 shadow-lg">
                  <p className="truncate px-3 py-2 text-xs text-muted-foreground">{accountEmail}</p>
                  <Link
                    href="/profile"
                    className="rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
                  >
                    Profile
                  </Link>
                  <Link
                    href="/my-posts"
                    className="rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
                  >
                    My posts
                  </Link>
                  <form action={signOutAction}>
                    <Button type="submit" variant="ghost" className="w-full justify-start">
                      Sign out
                    </Button>
                  </form>
                </div>
              </details>
            </>
          ) : (
            <Link href="/auth/login" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
