import { ItemCard } from '@/components/item-card'
import type { ItemWithImage } from '@/lib/items'

export type ProfileStats = {
  total: number
  lost: number
  found: number
  resolved: number
  saved: number
}

type ProfileDashboardProps = {
  stats: ProfileStats
  recentlyViewed: ItemWithImage[]
}

const STAT_LABELS: { key: keyof ProfileStats; label: string }[] = [
  { key: 'total', label: 'Your posts' },
  { key: 'lost', label: 'Lost' },
  { key: 'found', label: 'Found' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'saved', label: 'Saved' },
]

export function ProfileDashboard({ stats, recentlyViewed }: ProfileDashboardProps) {
  return (
    <section aria-labelledby="dashboard-title" className="flex flex-col gap-6">
      <h2 id="dashboard-title" className="text-2xl font-bold tracking-tight">
        Your activity
      </h2>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {STAT_LABELS.map((stat) => (
          <div key={stat.key} className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-4">
            <dt className="text-sm text-muted-foreground">{stat.label}</dt>
            <dd className="text-2xl font-bold">{stats[stat.key]}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">Recently viewed</h3>
        {recentlyViewed.length > 0 ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentlyViewed.map((item) => (
              <li key={item.id} className="flex">
                <ItemCard item={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            Posts you open will appear here.
          </p>
        )}
      </div>
    </section>
  )
}
