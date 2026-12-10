import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'

export function LandingHero() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-8 px-4 py-16 sm:px-6 sm:py-28">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
        Campus lost &amp; found
      </p>
      <h1 className="max-w-3xl text-balance text-5xl font-bold tracking-tight sm:text-7xl">
        Lost something on campus? Let your community help you find it.
      </h1>
      <p className="max-w-xl text-pretty text-lg text-muted-foreground">
        FINDORA connects students with the people who found their things, one
        campus at a time.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/auth/sign-up"
          className={buttonVariants({ size: 'lg', className: 'h-12 px-5 text-base' })}
        >
          Get started
          <ArrowRight aria-hidden="true" />
        </Link>
        <Link
          href="/auth/login"
          className={buttonVariants({
            variant: 'outline',
            size: 'lg',
            className: 'h-12 px-5 text-base',
          })}
        >
          Sign in
        </Link>
      </div>
    </main>
  )
}
