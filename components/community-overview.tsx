import { CalendarClock, PackageCheck, Search } from 'lucide-react'
import Link from 'next/link'
import { CommunitySwitcher } from '@/components/community-switcher'
import { categoryLabel, type Community, type ItemWithImage } from '@/lib/items'

const RECENT_LIMIT = 4

type CommunityOverviewProps = {
  communities: Community[]
  currentId: string
  communityName: string
  items: ItemWithImage[]
}

export function CommunityOverview({
  communities,
  currentId,
  communityName,
  items,
}: CommunityOverviewProps) {
  const activeItems = items.filter((item) => item.status === 'open')
  const stats = [
    {
      label: 'Active lost posts',
      value: activeItems.filter((item) => item.kind === 'lost').length,
      Icon: Search,
      toneClassName: 'bg-primary text-primary-foreground',
    },
    {
      label: 'Active found posts',
      value: activeItems.filter((item) => item.kind === 'found').length,
      Icon: PackageCheck,
      toneClassName: 'border border-border bg-secondary text-foreground',
    },
  ]
  const recentItems = items.slice(0, RECENT_LIMIT)

  return (
    <section aria-labelledby="community-overview-title" className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">
            Community overview
          </p>
          <h2 id="community-overview-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            {communityName}
          </h2>
        </div>
        <CommunitySwitcher communities={communities} currentId={currentId} />
      </div>

      <dl className="grid gap-4 sm:grid-cols-2">
        {stats.map(({ label, value, Icon, toneClassName }) => (
          <div
            key={label}
            className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5"
          >
            <span
              className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${toneClassName}`}
            >
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <div className="flex flex-col">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-3xl font-bold tracking-tight tabular-nums">{value}</dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-2 text-muted-foreground">
          <CalendarClock aria-hidden="true" className="size-4" />
          <h3 className="text-sm font-semibold text-foreground">Recently added</h3>
        </div>
        {recentItems.length > 0 ? (
          <ul className="flex flex-col divide-y divide-border">
            {recentItems.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/items/${item.id}`}
                  className="flex items-center justify-between gap-4 py-3 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{item.title}</span>
                    <span className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
                      {categoryLabel(item.category)}
                    </span>
                  </span>
                  <span
                    className={
                      item.kind === 'lost'
                        ? 'shrink-0 rounded-md bg-primary px-2 py-1 font-mono text-[11px] font-semibold tracking-wider text-primary-foreground uppercase'
                        : 'shrink-0 rounded-md border border-border px-2 py-1 font-mono text-[11px] font-semibold tracking-wider text-foreground uppercase'
                    }
                  >
                    {item.kind === 'lost' ? 'Lost' : 'Found'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No posts yet. Be the first to report something.
          </p>
        )}
      </div>
    </section>
  )
}
