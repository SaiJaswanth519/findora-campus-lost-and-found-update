'use client'

import { deleteItemAction, setItemStatusAction } from '@/app/actions'
import { Button } from '@/components/ui/button'
import type { ItemStatus } from '@/lib/items'

type OwnerControlsProps = {
  itemId: string
  status: ItemStatus
}

export function OwnerControls({ itemId, status }: OwnerControlsProps) {
  const nextStatus: ItemStatus = status === 'open' ? 'resolved' : 'open'

  return (
    <section
      aria-labelledby="owner-controls-title"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
    >
      <h2 id="owner-controls-title" className="font-semibold">
        Manage your post
      </h2>
      <div className="flex flex-wrap gap-2">
        <form action={setItemStatusAction}>
          <input type="hidden" name="id" value={itemId} />
          <input type="hidden" name="status" value={nextStatus} />
          <Button type="submit" variant="outline">
            {status === 'open' ? 'Mark as resolved' : 'Reopen post'}
          </Button>
        </form>
        <form
          action={deleteItemAction}
          onSubmit={(event) => {
            if (!window.confirm('Delete this post? This cannot be undone.')) {
              event.preventDefault()
            }
          }}
        >
          <input type="hidden" name="id" value={itemId} />
          <Button type="submit" variant="ghost">
            Delete post
          </Button>
        </form>
      </div>
    </section>
  )
}
