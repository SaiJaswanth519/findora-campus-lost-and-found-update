import { ItemCard } from '@/components/item-card'
import type { ItemWithImage } from '@/lib/items'

type PostSectionProps = {
  id: string
  title: string
  items: ItemWithImage[]
  emptyMessage: string
}

export function PostSection({ id, title, items, emptyMessage }: PostSectionProps) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={id} className="text-2xl font-bold tracking-tight">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">
          {items.length} {items.length === 1 ? 'post' : 'posts'}
        </p>
      </div>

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
          {emptyMessage}
        </p>
      )}
    </section>
  )
}
