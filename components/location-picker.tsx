'use client'

import dynamic from 'next/dynamic'
import { LocateFixed, Search, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import type { MapPoint } from '@/components/location-map'

const LocationPickerMap = dynamic(
  () => import('@/components/location-map').then((mod) => mod.LocationPickerMap),
  {
    ssr: false,
    loading: () => <div className="h-72 rounded-xl bg-muted" aria-hidden="true" />,
  },
)

const NOMINATIM_SEARCH_URL = 'https://nominatim.openstreetmap.org/search'
const NOMINATIM_REVERSE_URL = 'https://nominatim.openstreetmap.org/reverse'
const MAX_PLACE_NAME_LENGTH = 200

type SearchResult = MapPoint & { name: string }

async function reverseGeocode(point: MapPoint): Promise<string | null> {
  const url = new URL(NOMINATIM_REVERSE_URL)
  url.searchParams.set('format', 'jsonv2')
  url.searchParams.set('lat', String(point.latitude))
  url.searchParams.set('lon', String(point.longitude))
  url.searchParams.set('zoom', '18')

  try {
    const response = await fetch(url, { headers: { 'Accept-Language': 'en' } })
    if (!response.ok) return null
    const data = (await response.json()) as { display_name?: string }
    return data.display_name?.slice(0, MAX_PLACE_NAME_LENGTH) ?? null
  } catch {
    return null
  }
}

async function searchPlace(query: string): Promise<SearchResult | null> {
  const url = new URL(NOMINATIM_SEARCH_URL)
  url.searchParams.set('format', 'jsonv2')
  url.searchParams.set('limit', '1')
  url.searchParams.set('q', query)

  const response = await fetch(url, { headers: { 'Accept-Language': 'en' } })
  if (!response.ok) return null
  const [result] = (await response.json()) as {
    lat: string
    lon: string
    display_name: string
  }[]
  if (!result) return null

  return {
    latitude: Number(result.lat),
    longitude: Number(result.lon),
    name: result.display_name.slice(0, MAX_PLACE_NAME_LENGTH),
  }
}

const inputClassName =
  'h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

export function LocationPicker() {
  const [point, setPoint] = useState<MapPoint | null>(null)
  const [locationName, setLocationName] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLocating, setIsLocating] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function choosePoint(nextPoint: MapPoint, knownName?: string) {
    setPoint(nextPoint)
    setMessage(null)
    setLocationName(knownName ?? (await reverseGeocode(nextPoint)) ?? '')
  }

  function handleUseCurrentLocation() {
    if (!('geolocation' in navigator)) {
      setMessage('Location is not available in this browser. Search or tap the map instead.')
      return
    }
    setIsLocating(true)
    setMessage(null)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false)
        void choosePoint({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
      },
      () => {
        setIsLocating(false)
        setMessage('We could not access your location. Search for a place or tap the map instead.')
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    )
  }

  async function handleSearch() {
    const query = searchQuery.trim()
    if (!query) return
    setIsSearching(true)
    setMessage(null)
    try {
      const result = await searchPlace(query)
      if (result) {
        await choosePoint(result, result.name)
      } else {
        setMessage('No place matched that search. Try a nearby building or street.')
      }
    } catch {
      setMessage('Place search is unavailable right now. You can still tap the map.')
    } finally {
      setIsSearching(false)
    }
  }

  function handleSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault()
      void handleSearch()
    }
  }

  function handleClear() {
    setPoint(null)
    setLocationName('')
    setMessage(null)
  }

  return (
    <fieldset className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <legend className="px-1 text-sm font-medium">
        Location <span className="font-normal text-muted-foreground">(optional)</span>
      </legend>
      <p className="text-sm text-muted-foreground">
        Tap the map to drop a pin, use your current location once, or search for a place.
      </p>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label className="block">
          <span className="sr-only">Search for a place</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search a building, street, or place"
            className={inputClassName}
          />
        </label>
        <Button
          type="button"
          variant="outline"
          className="h-11"
          onClick={handleSearch}
          disabled={isSearching}
        >
          <Search aria-hidden="true" />
          {isSearching ? 'Searching...' : 'Search'}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-11"
          onClick={handleUseCurrentLocation}
          disabled={isLocating}
        >
          <LocateFixed aria-hidden="true" />
          {isLocating ? 'Locating...' : 'Use current location'}
        </Button>
      </div>

      <LocationPickerMap point={point} onSelect={(next) => void choosePoint(next)} />

      {point ? (
        <>
          <input type="hidden" name="latitude" value={point.latitude} />
          <input type="hidden" name="longitude" value={point.longitude} />
          <div className="flex flex-col gap-2">
            <label htmlFor="location_name" className="text-sm font-medium">
              Place name
            </label>
            <input
              id="location_name"
              name="location_name"
              type="text"
              value={locationName}
              maxLength={MAX_PLACE_NAME_LENGTH}
              onChange={(event) => setLocationName(event.target.value)}
              placeholder="e.g. Main library, second floor"
              className={inputClassName}
            />
            <div>
              <Button type="button" variant="ghost" size="sm" onClick={handleClear}>
                <X aria-hidden="true" />
                Remove location
              </Button>
            </div>
          </div>
        </>
      ) : null}

      {message ? (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      ) : null}
    </fieldset>
  )
}
