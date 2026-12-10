'use client'

import { PackageCheck, Search, X } from 'lucide-react'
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
  'h-11 w-full rounded-xl border border-input bg-card text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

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

  const hasActiveFilters =
    query.trim() !== '' || kindFilter !== 'all' || categoryFilter !== 'all'

  function clearFilters() {
    setQuery('')
    setKindFilter('all')
    setCategoryFilter('all')
  }

  return (
    <section id="feed" aria-labelledby="feed-title" className="flex scroll-mt-24 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">
          Lost &amp; found feed
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="feed-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            Recent in {communityName}
          </h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            Showing {visibleItems.length} of {items.length} posts
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_auto_auto] md:items-center">
        <label className="relative block">
          <span className="sr-only">Search items</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, description, or place"
            className={`${fieldClassName} pr-3 pl-10`}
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
              className="h-9 min-w-16 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-all duration-200 hover:text-foreground active:scale-[0.98] aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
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

      {hasActiveFilters ? (
        <div className="-mt-3 flex justify-end">
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <X aria-hidden="true" className="size-4" />
            Clear filters
          </button>
        </div>
      ) : null}

      {visibleItems.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => (
            <li key={item.id} className="flex">
              <ItemCard item={item} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="findora-grid flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl border border-border bg-card text-primary">
            {items.length === 0 ? (
              <PackageCheck aria-hidden="true" className="size-5" />
            ) : (
              <Search aria-hidden="true" className="size-5" />
            )}
          </span>
          {items.length === 0 ? (
            <>
              <p className="font-semibold">No posts in {communityName} yet.</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Be the first to report something lost or found.
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold">No items match these filters.</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Try a different search, or clear the filters to see every post.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-2 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Clear filters
              </button>
            </>
          )}
        </div>
      )}
    </section>
  )
}
