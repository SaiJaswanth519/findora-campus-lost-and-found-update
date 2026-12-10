import { MapPin, PackageCheck, Search } from 'lucide-react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

type HomeActionsProps = {
  communityName: string
}

export function HomeActions({ communityName }: HomeActionsProps) {
  return (
    <section
      aria-labelledby="hero-title"
      className="findora-hero relative isolate flex flex-col gap-8 overflow-hidden rounded-3xl border border-border bg-card px-6 py-12 sm:px-12 sm:py-20"
    >
      <p className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1.5 font-mono text-xs tracking-wider text-muted-foreground uppercase">
        <MapPin aria-hidden="true" className="size-3.5 text-primary" />
        {communityName}
      </p>

      <div className="flex max-w-3xl flex-col gap-5">
        <h1 id="hero-title" className="text-balance text-5xl font-bold tracking-tight sm:text-6xl">
          Lost Something? <span className="text-primary">Find It Here.</span>
        </h1>
        <p className="max-w-xl text-pretty text-lg text-muted-foreground">
          Your campus community makes finding lost belongings easier.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/post/lost"
          className={buttonVariants({
            size: 'lg',
            className:
              'h-12 px-6 text-base shadow-[0_12px_32px_-12px_color-mix(in_oklab,var(--primary)_80%,transparent)] transition-transform hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transform-none',
          })}
        >
          <Search aria-hidden="true" />
          I Lost Something
        </Link>
        <Link
          href="/post/found"
          className={buttonVariants({
            variant: 'outline',
            size: 'lg',
            className:
              'h-12 px-6 text-base transition-transform hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transform-none',
          })}
        >
          <PackageCheck aria-hidden="true" />
          I Found Something
        </Link>
      </div>
    </section>
  )
}
