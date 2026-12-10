'use client'

import 'leaflet/dist/leaflet.css'
import { divIcon, type LatLngBoundsExpression, type LatLngTuple } from 'leaflet'
import Link from 'next/link'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'

export type CampusMapItem = {
  id: string
  title: string
  kind: 'lost' | 'found'
  status: 'open' | 'resolved'
  latitude: number
  longitude: number
  locationName: string | null
}

const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
const WORLD_CENTER: LatLngTuple = [20, 0]

const PIN_COLORS: Record<CampusMapItem['kind'], string> = {
  lost: 'var(--primary)',
  found: 'var(--foreground)',
}

function createPinIcon(kind: CampusMapItem['kind']) {
  return divIcon({
    className: 'findora-pin',
    html: `<span class="findora-pin-dot" style="background:${PIN_COLORS[kind]}"></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

const PIN_ICONS = {
  lost: createPinIcon('lost'),
  found: createPinIcon('found'),
}

function directionsUrl(latitude: number, longitude: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
}

type CampusMapViewProps = {
  items: CampusMapItem[]
}

export function CampusMapView({ items }: CampusMapViewProps) {
  const bounds: LatLngBoundsExpression | undefined =
    items.length > 0 ? items.map((item): LatLngTuple => [item.latitude, item.longitude]) : undefined

  return (
    <div className="h-[60dvh] min-h-80 w-full overflow-hidden rounded-3xl border border-border">
      <MapContainer
        center={WORLD_CENTER}
        zoom={2}
        bounds={bounds}
        boundsOptions={{ padding: [48, 48], maxZoom: 17 }}
        className="size-full"
      >
        <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
        {items.map((item) => (
          <Marker
            key={item.id}
            position={[item.latitude, item.longitude]}
            icon={PIN_ICONS[item.kind]}
            title={item.title}
          >
            <Popup>
              <div className="flex min-w-48 flex-col gap-2 rounded-lg bg-card p-3 text-card-foreground">
                <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                  {item.kind === 'lost' ? 'Lost' : 'Found'}
                  {item.status === 'resolved' ? ' · Resolved' : ''}
                </p>
                <p className="font-semibold">{item.title}</p>
                {item.locationName ? (
                  <p className="text-sm text-muted-foreground">{item.locationName}</p>
                ) : null}
                <Link
                  href={`/items/${item.id}`}
                  className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  View details
                </Link>
                <a
                  href={directionsUrl(item.latitude, item.longitude)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Get directions (opens Google Maps)
                </a>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
