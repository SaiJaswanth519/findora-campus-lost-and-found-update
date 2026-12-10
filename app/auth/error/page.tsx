import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { buttonVariants } from '@/components/ui/button'

export default function AuthErrorPage() {
  return (
    <>
      <SiteHeader communityName={null} accountEmail={null} unreadCount={0} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight">We could not sign you in</h1>
        <p className="text-pretty text-muted-foreground">
          The sign-in link may have expired or already been used. Try signing in
          again.
        </p>
        <Link href="/auth/login" className={buttonVariants({ size: 'lg', className: 'h-11 w-fit' })}>
          Back to sign in
        </Link>
      </main>
    </>
  )
}
