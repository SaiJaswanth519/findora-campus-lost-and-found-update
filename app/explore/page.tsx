import { redirect } from 'next/navigation'
import { AppFrame } from '@/components/app-frame'
import { ExploreFilters, type ExploreFilterValues } from '@/components/explore-filters'
import { ItemCard } from '@/components/item-card'
import { CATEGORY_VALUES, isItemKind } from '@/lib/items'
import {
  getActiveCommunities,
  getCurrentUser,
  getProfileCommunityId,
  searchItems,
  type ItemSearchFilters,
} from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

const DATE_WINDOW_DAYS: Record<string, number> = { '7': 7, '30': 30, '90': 90 }
const RESULT_LIMIT = 100
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000

type ExplorePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function readParam(params: Record<string, string | string[] | undefined>, key: string): string {
  const value = params[key]
  return typeof value === 'string' ? value.trim() : ''
}

function sinceDateFor(windowKey: string): string {
  const days = DATE_WINDOW_DAYS[windowKey]
  return new Date(Date.now() - days * MILLISECONDS_PER_DAY).toISOString().slice(0, 10)
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const params = await searchParams

  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) redirect('/auth/login?next=/explore')

  const [communities, profileCommunityId] = await Promise.all([
    getActiveCommunities(supabase),
    getProfileCommunityId(supabase, user.id),
  ])
  const profileCommunity = communities.find((candidate) => candidate.id === profileCommunityId)

  const campusParam = readParam(params, 'campus')
  const campusId =
    campusParam === 'all'
      ? null
      : (communities.find((candidate) => candidate.id === campusParam)?.id ?? profileCommunityId)

  const kindParam = readParam(params, 'kind')
  const kind = isItemKind(kindParam) ? kindParam : ''
  const categoryParam = readParam(params, 'category')
  const category = CATEGORY_VALUES.includes(categoryParam) ? categoryParam : ''
  const dateParam = readParam(params, 'date')
  const date = Object.hasOwn(DATE_WINDOW_DAYS, dateParam) ? dateParam : 'any'
  const sort = readParam(params, 'sort') === 'oldest' ? 'oldest' : 'newest'
  const query = readParam(params, 'q')
  const location = readParam(params, 'location')

  const filters: ItemSearchFilters = {
    communityId: campusId,
    kind: kind || null,
    category: category || null,
    query,
    location,
    sinceDate: date === 'any' ? null : sinceDateFor(date),
    sort,
  }
  const items = await searchItems(supabase, filters)

  const filterValues: ExploreFilterValues = {
    campus: campusId ?? 'all',
    query,
    kind,
    category,
    location,
    date,
    sort,
  }
  const resultLabel = items.length === 1 ? '1 post' : `${items.length} posts`

  return (
    <AppFrame communityName={profileCommunity?.name ?? null}>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-col gap-2">
          <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">Browse</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Explore posts</h1>
          <p className="text-muted-foreground">
            Search lost and found items, then narrow by campus, type, category, location, and date.
          </p>
        </header>

        <ExploreFilters communities={communities} values={filterValues} />

        <section aria-live="polite" aria-label="Results" className="flex flex-col gap-6">
          <p className="text-sm text-muted-foreground">
            {resultLabel}
            {items.length >= RESULT_LIMIT ? ` (showing the latest ${RESULT_LIMIT})` : ''}
          </p>

          {items.length > 0 ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <li key={item.id} className="flex">
                  <ItemCard item={item} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
              No posts match these filters. Try a wider date range or a different search.
            </p>
          )}
        </section>
      </main>
    </AppFrame>
  )
}
