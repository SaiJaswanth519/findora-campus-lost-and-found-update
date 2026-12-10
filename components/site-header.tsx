import Link from 'next/link'
import { signOutAction } from '@/app/actions'
import { Button, buttonVariants } from '@/components/ui/button'

type SiteHeaderProps = {
  communityName: string | null
  signedIn: boolean
}

export function SiteHeader({ communityName, signedIn }: SiteHeaderProps) {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-md"
        >
          <span className="size-2.5 rounded-full bg-primary" aria-hidden="true" />
          FINDORA
        </Link>

        <div className="flex items-center gap-3">
          {communityName ? (
            <p className="hidden font-mono text-xs uppercase tracking-wider text-muted-foreground sm:block">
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
