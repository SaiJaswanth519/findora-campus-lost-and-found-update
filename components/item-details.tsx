import { ArrowLeft, ImageOff } from 'lucide-react'
import Link from 'next/link'
import { ItemContact } from '@/components/item-contact'
import { ItemLocation } from '@/components/item-location'
import { OwnerControls } from '@/components/owner-controls'
import { ReportItemForm } from '@/components/report-item-form'
import { SaveItemButton } from '@/components/save-item-button'
import { ShareItemButton } from '@/components/share-item-button'
import { categoryLabel, formatItemDate, type ItemWithImage } from '@/lib/items'

const REPORT_STATUS_MESSAGES: Record<string, string> = {
  received: 'Thanks. Your report was received.',
  duplicate: 'You have already reported this post.',
  invalid: 'Choose a reason and keep details under 500 characters. You cannot report your own post.',
  error: 'Your report could not be sent. Please try again.',
}

type ItemDetailsProps = {
  item: ItemWithImage
  isOwner: boolean
  contactPhone: string | null
  isSaved: boolean
  reportStatus: string | null
}

export function ItemDetails({
  item,
  isOwner,
  contactPhone,
  isSaved,
  reportStatus,
}: ItemDetailsProps) {
  const isLost = item.kind === 'lost'
  const isResolved = item.status === 'resolved'
  const reportMessage = reportStatus ? REPORT_STATUS_MESSAGES[reportStatus] : undefined

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-6 sm:px-6 sm:py-10">
      <Link
        href="/"
        className="inline-flex w-fit items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to feed
      </Link>

      {reportMessage ? (
        <p role="status" className="rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground">
          {reportMessage}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <div className="overflow-hidden rounded-3xl border border-border bg-card">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.title}
              className="aspect-4/3 size-full object-cover"
            />
          ) : (
            <div className="findora-grid flex aspect-4/3 flex-col items-center justify-center gap-3 bg-muted text-muted-foreground">
              <span className="flex size-16 items-center justify-center rounded-2xl border border-border bg-card">
                <ImageOff aria-hidden="true" className="size-7" />
              </span>
              <p className="font-mono text-xs tracking-[0.2em] uppercase">No photo was added</p>
            </div>
          )}
        </div>

        <section
          aria-label="Item details"
          className="flex flex-col gap-6 rounded-3xl border border-border bg-card p-6 sm:p-8"
        >
          <div className="flex flex-wrap gap-2">
            <span
              className={
                isLost
                  ? 'rounded-md bg-primary px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-primary-foreground uppercase'
                  : 'rounded-md border border-border px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-foreground uppercase'
              }
            >
              {isLost ? 'Lost' : 'Found'}
            </span>
            <span className="rounded-md border border-border px-2.5 py-1 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
              {categoryLabel(item.category)}
            </span>
            {isResolved ? (
              <span className="rounded-md bg-secondary px-2.5 py-1 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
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
          ) : (
            <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
              Location unavailable. No map location was saved for this post.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {isOwner ? null : <SaveItemButton itemId={item.id} isSaved={isSaved} />}
            <ShareItemButton path={`/items/${item.id}`} />
          </div>

          {!isOwner ? <ItemContact phone={contactPhone} /> : null}

          {isOwner ? <OwnerControls itemId={item.id} status={item.status} /> : null}

          {isOwner ? null : <ReportItemForm itemId={item.id} />}
        </section>
      </div>
    </main>
  )
}
