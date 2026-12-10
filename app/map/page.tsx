import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AppFrame } from '@/components/app-frame'
import { CampusMapView, type CampusMapItem } from '@/components/campus-map-view'
import {
  getActiveCommunities,
  getCommunityItems,
  getCurrentUser,
  getProfileCommunityId,
} from '@/lib/queries'
import { createClient } from '@/lib/supabase/server'

type MapPageProps = {
  searchParams: Promise<{ kind?: string }>
}

const MAP_FILTERS = [
  { value: 'all', label: 'All posts' },
  { value: 'lost', label: 'Lost' },
  { value: 'found', label: 'Found' },
] as const

export default async function CampusMapPage({ searchParams }: MapPageProps) {
  const { kind } = await searchParams
  const activeKind = kind === 'lost' || kind === 'found' ? kind : 'all'

  const supabase = await createClient()
  const user = await getCurrentUser(supabase)
  if (!user) redirect('/auth/login?next=/map')

  const [communities, communityId] = await Promise.all([
    getActiveCommunities(supabase),
    getProfileCommunityId(supabase, user.id),
  ])
  const community = communities.find((candidate) => candidate.id === communityId)

  const items = community ? await getCommunityItems(supabase, community.id) : []
  const visibleItems = items.filter((item) => activeKind === 'all' || item.kind === activeKind)
  const mapItems = visibleItems.flatMap((item): CampusMapItem[] =>
    item.latitude !== null && item.longitude !== null
      ? [
          {
            id: item.id,
            title: item.title,
            kind: item.kind,
            status: item.status,
            latitude: item.latitude,
            longitude: item.longitude,
            locationName: item.location_name,
          },
        ]
      : [],
  )
  const unmappedCount = visibleItems.length - mapItems.length

  return (
    <AppFrame communityName={community?.name ?? null}>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-col gap-2">
          <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">Find your way</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Campus map</h1>
          <p className="text-muted-foreground">
            Posts with a saved location on your campus. Select a marker to preview a post or get directions.
          </p>
        </header>

        {community ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <nav aria-label="Filter map by type">
                <ul className="flex flex-wrap gap-2">
                  {MAP_FILTERS.map((filter) => {
                    const isActive = activeKind === filter.value
                    return (
                      <li key={filter.value}>
                        <Link
                          href={filter.value === 'all' ? '/map' : `/map?kind=${filter.value}`}
                          aria-current={isActive ? 'page' : undefined}
                          className={`inline-flex rounded-full border px-4 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                            isActive
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-card text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {filter.label}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </nav>

              <ul className="flex items-center gap-4 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-3 rounded-full bg-primary" />
                  Lost
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-3 rounded-full bg-foreground" />
                  Found
                </li>
              </ul>
            </div>

            <CampusMapView key={activeKind} items={mapItems} />

            {unmappedCount > 0 ? (
              <p className="text-sm text-muted-foreground">
                {unmappedCount} {unmappedCount === 1 ? 'post has' : 'posts have'} no saved map location and{' '}
                {unmappedCount === 1 ? 'is' : 'are'} not shown. Find them in{' '}
                <Link href="/explore" className="font-medium text-primary underline-offset-4 hover:underline">
                  Explore
                </Link>
                .
              </p>
            ) : null}
          </>
        ) : (
          <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            Choose your campus to see its map.{' '}
            <Link href="/community" className="font-medium text-primary underline-offset-4 hover:underline">
              Choose campus
            </Link>
          </p>
        )}
      </main>
    </AppFrame>
  )
}
