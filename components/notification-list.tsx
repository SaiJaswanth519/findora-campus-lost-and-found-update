import Link from 'next/link'
import { markNotificationsReadAction } from '@/app/actions'
import { Button } from '@/components/ui/button'
import type { NotificationRow } from '@/lib/queries'

const KIND_LABELS: Record<NotificationRow['kind'], string> = {
  new_item: 'New post',
  item_saved: 'Saved',
  item_resolved: 'Resolved',
}

function formatTimestamp(isoTimestamp: string): string {
  return new Date(isoTimestamp).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

type NotificationListProps = {
  notifications: NotificationRow[]
  unreadCount: number
}

export function NotificationList({ notifications, unreadCount }: NotificationListProps) {
  if (notifications.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
        You have no notifications yet. Saved posts, new campus posts, and resolved items appear here.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {unreadCount > 0 ? (
        <form action={markNotificationsReadAction} className="flex">
          <Button type="submit" variant="outline">
            Mark all as read ({unreadCount})
          </Button>
        </form>
      ) : null}

      <ul className="flex flex-col gap-3">
        {notifications.map((notification) => {
          const isUnread = notification.read_at === null

          return (
            <li
              key={notification.id}
              className={`flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between ${
                isUnread ? 'border-primary/60' : 'border-border'
              }`}
            >
              <div className="flex min-w-0 flex-col gap-1">
                <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                  {KIND_LABELS[notification.kind]} · {formatTimestamp(notification.created_at)}
                </p>
                <p className="text-sm text-foreground">{notification.message}</p>
                {notification.item_id ? (
                  <Link
                    href={`/items/${notification.item_id}`}
                    className="w-fit text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    View post
                  </Link>
                ) : null}
              </div>

              {isUnread ? (
                <form action={markNotificationsReadAction} className="shrink-0">
                  <input type="hidden" name="id" value={notification.id} />
                  <Button type="submit" variant="ghost" size="sm">
                    Mark as read
                  </Button>
                </form>
              ) : (
                <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                  Read
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
