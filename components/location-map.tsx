'use client'

import 'leaflet/dist/leaflet.css'
import { divIcon } from 'leaflet'
import { useEffect } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'

export type MapPoint = {
  latitude: number
  longitude: number
}

const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
const WORLD_CENTER: [number, number] = [20, 0]
const pinIcon = divIcon({
  className: 'findora-pin',
  html: '<span class="findora-pin-dot"></span>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
})

function RecenterMap({ latitude, longitude }: MapPoint) {
  const map = useMap()

  useEffect(() => {
    map.flyTo([latitude, longitude], Math.max(map.getZoom(), 16))
  }, [map, latitude, longitude])

  return null
}

function ClickToPlacePin({ onSelect }: { onSelect: (point: MapPoint) => void }) {
  useMapEvents({
    click: (event) => onSelect({ latitude: event.latlng.lat, longitude: event.latlng.lng }),
  })
  return null
}

type LocationPickerMapProps = {
  point: MapPoint | null
  onSelect: (point: MapPoint) => void
}

export function LocationPickerMap({ point, onSelect }: LocationPickerMapProps) {
  const center: [number, number] = point
    ? [point.latitude, point.longitude]
    : WORLD_CENTER

  return (
    <div className="h-72 overflow-hidden rounded-xl border border-border">
      <MapContainer center={center} zoom={point ? 16 : 2} className="size-full">
        <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
        <ClickToPlacePin onSelect={onSelect} />
        {point ? (
          <>
            <RecenterMap latitude={point.latitude} longitude={point.longitude} />
            <Marker
              position={[point.latitude, point.longitude]}
              icon={pinIcon}
              draggable
              eventHandlers={{
                dragend: (event) => {
                  const { lat, lng } = event.target.getLatLng()
                  onSelect({ latitude: lat, longitude: lng })
                },
              }}
            />
          </>
        ) : null}
      </MapContainer>
    </div>
  )
}

type ItemLocationMapProps = MapPoint & {
  label: string
}

export function ItemLocationMap({ latitude, longitude, label }: ItemLocationMapProps) {
  const center: [number, number] = [latitude, longitude]

  return (
    <div className="h-72 overflow-hidden rounded-xl border border-border">
      <MapContainer center={center} zoom={16} scrollWheelZoom={false} className="size-full">
        <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
        <Marker position={center} icon={pinIcon} title={label} />
      </MapContainer>
    </div>
  )
}
