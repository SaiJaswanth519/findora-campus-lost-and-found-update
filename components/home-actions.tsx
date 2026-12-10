import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export function HomeActions() {
  return (
    <section aria-label="Report an item" className="grid gap-4 sm:grid-cols-2">
      <Link
        href="/post/lost"
        className="group flex min-h-44 flex-col justify-between gap-8 rounded-2xl bg-primary p-6 text-primary-foreground transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-8"
      >
        <span className="font-mono text-xs uppercase tracking-[0.2em] opacity-80">
          Lost
        </span>
        <span className="flex items-end justify-between gap-4">
          <span className="text-3xl font-bold tracking-tight sm:text-4xl">
            I LOST SOMETHING
          </span>
          <ArrowRight
            aria-hidden="true"
            className="size-8 shrink-0 transition-transform group-hover:translate-x-1"
          />
        </span>
      </Link>

      <Link
        href="/post/found"
        className="group flex min-h-44 flex-col justify-between gap-8 rounded-2xl border border-border bg-card p-6 text-foreground transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-8"
      >
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Found
        </span>
        <span className="flex items-end justify-between gap-4">
          <span className="text-3xl font-bold tracking-tight sm:text-4xl">
            I FOUND SOMETHING
          </span>
          <ArrowRight
            aria-hidden="true"
            className="size-8 shrink-0 text-primary transition-transform group-hover:translate-x-1"
          />
        </span>
      </Link>
    </section>
  )
}
