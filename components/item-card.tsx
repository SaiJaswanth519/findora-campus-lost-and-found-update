import { ImageOff, MapPin } from 'lucide-react'
import Link from 'next/link'
import { categoryLabel, formatItemDate, itemImageUrl, type Item } from '@/lib/items'

type ItemCardProps = {
  item: Item
}

export function ItemCard({ item }: ItemCardProps) {
  const isLost = item.kind === 'lost'

  return (
    <Link
      href={`/items/${item.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="relative aspect-4/3 bg-muted">
        {item.image_path ? (
          <img
            src={itemImageUrl(item.image_path)}
            alt={item.title}
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageOff aria-hidden="true" className="size-8" />
            <span className="text-xs">No photo</span>
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <span
            className={
              isLost
                ? 'rounded-md bg-primary px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary-foreground'
                : 'rounded-md border border-border bg-background/85 px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground'
            }
          >
            {isLost ? 'Lost' : 'Found'}
          </span>
          {item.status === 'resolved' ? (
            <span className="rounded-md bg-background/85 px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Resolved
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 text-base font-semibold text-balance">{item.title}</h3>
        <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
          {categoryLabel(item.category)} &middot; {formatItemDate(item.item_date)}
        </p>
        {item.location_name ? (
          <p className="mt-auto flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin aria-hidden="true" className="size-4 shrink-0" />
            <span className="truncate">{item.location_name}</span>
          </p>
        ) : null}
      </div>
    </Link>
  )
}
