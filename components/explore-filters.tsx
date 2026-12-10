import Link from 'next/link'
import { Button, buttonVariants } from '@/components/ui/button'
import { CATEGORIES, type Community } from '@/lib/items'

export type ExploreFilterValues = {
  campus: string
  query: string
  kind: string
  category: string
  location: string
  date: string
  sort: string
}

const DATE_OPTIONS = [
  { value: 'any', label: 'Any time' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
] as const

const fieldClassName =
  'h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

type ExploreFiltersProps = {
  communities: Community[]
  values: ExploreFilterValues
}

export function ExploreFilters({ communities, values }: ExploreFiltersProps) {
  return (
    <form
      method="get"
      action="/explore"
      aria-label="Filter posts"
      className="grid gap-4 rounded-3xl border border-border bg-card p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4"
    >
      <label className="flex flex-col gap-2 sm:col-span-2">
        <span className="text-sm font-medium">Search</span>
        <input
          type="search"
          name="q"
          defaultValue={values.query}
          placeholder="Title or description"
          className={fieldClassName}
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">Location</span>
        <input
          type="text"
          name="location"
          defaultValue={values.location}
          placeholder="Building, gate, or room"
          className={fieldClassName}
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">Campus</span>
        <select name="campus" defaultValue={values.campus} className={fieldClassName}>
          <option value="all">All campuses</option>
          {communities.map((community) => (
            <option key={community.id} value={community.id}>
              {community.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">Type</span>
        <select name="kind" defaultValue={values.kind} className={fieldClassName}>
          <option value="">Lost and found</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">Category</span>
        <select name="category" defaultValue={values.category} className={fieldClassName}>
          <option value="">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">Date</span>
        <select name="date" defaultValue={values.date} className={fieldClassName}>
          {DATE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">Sort</span>
        <select name="sort" defaultValue={values.sort} className={fieldClassName}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </label>

      <div className="flex flex-wrap items-center justify-end gap-3 sm:col-span-2 lg:col-span-4">
        <Link href="/explore" className={buttonVariants({ variant: 'ghost' })}>
          Clear filters
        </Link>
        <Button type="submit">Apply filters</Button>
      </div>
    </form>
  )
}
