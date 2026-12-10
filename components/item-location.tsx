'use client'

import { Navigation } from 'lucide-react'
import dynamic from 'next/dynamic'
import { buttonVariants } from '@/components/ui/button'

const ItemLocationMap = dynamic(
  () => import('@/components/location-map').then((mod) => mod.ItemLocationMap),
  {
    ssr: false,
    loading: () => <div className="h-72 rounded-xl bg-muted" aria-hidden="true" />,
  },
)

type ItemLocationProps = {
  latitude: number
  longitude: number
  locationName: string | null
}

export function ItemLocation({ latitude, longitude, locationName }: ItemLocationProps) {
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`

  return (
    <section aria-labelledby="item-location-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="item-location-title" className="text-lg font-semibold">
            Location
          </h2>
          {locationName ? (
            <p className="text-sm text-muted-foreground">{locationName}</p>
          ) : null}
        </div>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ size: 'lg' })}
        >
          <Navigation aria-hidden="true" />
          Get Directions
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
      <ItemLocationMap
        latitude={latitude}
        longitude={longitude}
        label={locationName ?? 'Item location'}
      />
    </section>
  )
}
