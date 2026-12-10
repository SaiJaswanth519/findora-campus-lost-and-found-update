'use client'

import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ItemCard } from '@/components/item-card'
import { CATEGORIES, type ItemWithImage } from '@/lib/items'

type KindFilter = 'all' | 'lost' | 'found'

const KIND_FILTERS: { value: KindFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'lost', label: 'Lost' },
  { value: 'found', label: 'Found' },
]

const fieldClassName =
  'h-11 w-full rounded-xl border border-input bg-card text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

type ItemFeedProps = {
  items: ItemWithImage[]
  communityName: string
}

export function ItemFeed({ items, communityName }: ItemFeedProps) {
  const [query, setQuery] = useState('')
  const [kindFilter, setKindFilter] = useState<KindFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return items.filter((item) => {
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false
      if (!normalizedQuery) return true
      return [item.title, item.description, item.location_name ?? ''].some((value) =>
        value.toLowerCase().includes(normalizedQuery),
      )
    })
  }, [items, query, kindFilter, categoryFilter])

  return (
    <section aria-labelledby="feed-title" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 id="feed-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          Recent in {communityName}
        </h2>
        <p className="text-sm text-muted-foreground">
          Lost and found posts from your campus, newest first.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_auto_auto] md:items-center">
        <label className="relative block">
          <span className="sr-only">Search items</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, description, or place"
            className={`${fieldClassName} pr-3 pl-9`}
          />
        </label>

        <div
          role="group"
          aria-label="Filter by type"
          className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-card p-1"
        >
          {KIND_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              aria-pressed={kindFilter === filter.value}
              onClick={() => setKindFilter(filter.value)}
              className="h-9 min-w-16 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {filter.label}
            </button>
          ))}
        </div>

        <label className="block">
          <span className="sr-only">Filter by category</span>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className={`${fieldClassName} px-3 md:w-48`}
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {visibleItems.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => (
            <li key={item.id}>
              <ItemCard item={item} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-start gap-2 rounded-2xl border border-dashed border-border p-8">
          <p className="font-semibold">No items match these filters.</p>
          <p className="text-sm text-muted-foreground">
            Try a different search, or post the item you lost or found.
          </p>
        </div>
      )}
    </section>
  )
}
