import { ArrowRight, ImageOff, MapPin } from 'lucide-react'
import Link from 'next/link'
import { categoryLabel, formatItemDate, type ItemWithImage } from '@/lib/items'

type ItemCardProps = {
  item: ItemWithImage
}

export function ItemCard({ item }: ItemCardProps) {
  const isLost = item.kind === 'lost'

  return (
    <Link
      href={`/items/${item.id}`}
      className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-[0_20px_48px_-28px_color-mix(in_oklab,var(--primary)_70%,transparent)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative aspect-4/3 overflow-hidden bg-muted">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.title}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <ItemImagePlaceholder />
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          <span
            className={
              isLost
                ? 'rounded-md bg-primary px-2 py-1 font-mono text-[11px] font-semibold tracking-wider text-primary-foreground uppercase shadow-[0_6px_18px_-6px_color-mix(in_oklab,var(--primary)_80%,transparent)]'
                : 'rounded-md border border-border bg-background/85 px-2 py-1 font-mono text-[11px] font-semibold tracking-wider text-foreground uppercase backdrop-blur-sm'
            }
          >
            {isLost ? 'Lost' : 'Found'}
          </span>
          {item.status === 'resolved' ? (
            <span className="rounded-md border border-border bg-background/85 px-2 py-1 font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase backdrop-blur-sm">
              Resolved
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="line-clamp-2 text-lg font-semibold text-balance">{item.title}</h3>
        {item.description ? (
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {item.description}
          </p>
        ) : null}

        <div className="mt-auto flex flex-col gap-2 pt-2 text-sm text-muted-foreground">
          {item.location_name ? (
            <p className="flex items-center gap-1.5">
              <MapPin aria-hidden="true" className="size-4 shrink-0" />
              <span className="truncate">{item.location_name}</span>
            </p>
          ) : null}
          <p className="font-mono text-xs tracking-wider uppercase">
            {categoryLabel(item.category)} &middot; {formatItemDate(item.item_date)}
          </p>
        </div>

        <span className="mt-2 flex items-center justify-between border-t border-border pt-4 text-sm font-medium text-foreground">
          View details
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
          />
        </span>
      </div>
    </Link>
  )
}

function ItemImagePlaceholder() {
  return (
    <div className="findora-grid flex size-full flex-col items-center justify-center gap-3 bg-muted text-muted-foreground">
      <span className="flex size-14 items-center justify-center rounded-2xl border border-border bg-card">
        <ImageOff aria-hidden="true" className="size-6" />
      </span>
      <span className="font-mono text-[11px] tracking-[0.2em] uppercase">No photo</span>
    </div>
  )
}
