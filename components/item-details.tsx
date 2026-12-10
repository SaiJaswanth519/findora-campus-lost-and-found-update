import { ArrowLeft, ImageOff } from 'lucide-react'
import Link from 'next/link'
import { ItemLocation } from '@/components/item-location'
import { OwnerControls } from '@/components/owner-controls'
import { categoryLabel, formatItemDate, itemImageUrl, type Item } from '@/lib/items'

type ItemDetailsProps = {
  item: Item
  isOwner: boolean
}

export function ItemDetails({ item, isOwner }: ItemDetailsProps) {
  const isLost = item.kind === 'lost'
  const isResolved = item.status === 'resolved'

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-6 sm:px-6 sm:py-10">
      <Link
        href="/"
        className="inline-flex w-fit items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to feed
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          {item.image_path ? (
            <img
              src={itemImageUrl(item.image_path)}
              alt={item.title}
              className="aspect-4/3 size-full object-cover"
            />
          ) : (
            <div className="flex aspect-4/3 flex-col items-center justify-center gap-2 bg-muted text-muted-foreground">
              <ImageOff aria-hidden="true" className="size-8" />
              <p className="text-sm">No photo was added</p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-2">
            <span
              className={
                isLost
                  ? 'rounded-md bg-primary px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary-foreground'
                  : 'rounded-md border border-border px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground'
              }
            >
              {isLost ? 'Lost' : 'Found'}
            </span>
            <span className="rounded-md border border-border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {categoryLabel(item.category)}
            </span>
            {isResolved ? (
              <span className="rounded-md bg-secondary px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Resolved
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-3">
            <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              {item.title}
            </h1>
            <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
              {isLost ? 'Lost' : 'Found'} on {formatItemDate(item.item_date)}
            </p>
          </div>

          {item.description ? (
            <p className="text-pretty leading-relaxed whitespace-pre-line text-foreground/90">
              {item.description}
            </p>
          ) : (
            <p className="text-muted-foreground">No details were added.</p>
          )}

          {item.latitude !== null && item.longitude !== null ? (
            <ItemLocation
              latitude={item.latitude}
              longitude={item.longitude}
              locationName={item.location_name}
            />
          ) : null}

          {isOwner ? <OwnerControls itemId={item.id} status={item.status} /> : null}
        </div>
      </div>
    </main>
  )
}
