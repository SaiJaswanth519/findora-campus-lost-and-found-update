import { MapPin } from 'lucide-react'
import Link from 'next/link'
import { signOutAction } from '@/app/actions'
import { Button, buttonVariants } from '@/components/ui/button'

type SiteHeaderProps = {
  communityName: string | null
  signedIn: boolean
}

const PRIMARY_NAV = [
  { href: '/', label: 'Home' },
  { href: '/explore', label: 'Explore' },
  { href: '/my-posts', label: 'My Posts' },
  { href: '/community', label: 'Community' },
  { href: '/profile', label: 'Profile' },
]

export function SiteHeader({ communityName, signedIn }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-6 sm:gap-8">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-[0_0_24px_-6px_color-mix(in_oklab,var(--primary)_80%,transparent)]">
              <MapPin aria-hidden="true" className="size-4" strokeWidth={2.5} />
            </span>
            FINDORA
          </Link>

          {signedIn ? (
            <nav aria-label="Primary" className="min-w-0 overflow-x-auto">
              <ul className="flex items-center gap-1">
                {PRIMARY_NAV.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="block rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {communityName ? (
            <p className="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-xs tracking-wider text-muted-foreground uppercase lg:inline-flex">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              {communityName}
            </p>
          ) : null}
          {signedIn ? (
            <form action={signOutAction}>
              <Button type="submit" variant="ghost" size="sm">
                Sign out
              </Button>
            </form>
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
