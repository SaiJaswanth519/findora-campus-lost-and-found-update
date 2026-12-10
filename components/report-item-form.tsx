import { reportItemAction } from '@/app/actions'
import { Button } from '@/components/ui/button'

const REPORT_REASON_OPTIONS = [
  { value: 'spam', label: 'Spam' },
  { value: 'scam', label: 'Scam or fraud' },
  { value: 'inappropriate', label: 'Inappropriate content' },
  { value: 'other', label: 'Something else' },
] as const

const fieldClassName =
  'w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

type ReportItemFormProps = {
  itemId: string
}

export function ReportItemForm({ itemId }: ReportItemFormProps) {
  return (
    <details className="rounded-2xl border border-border p-4">
      <summary className="cursor-pointer text-sm font-medium text-foreground underline-offset-4 hover:underline">
        Report this post
      </summary>
      <form action={reportItemAction} className="mt-4 flex flex-col gap-4">
        <input type="hidden" name="id" value={itemId} />
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Reason</span>
          <select name="reason" defaultValue="spam" required className={`h-11 ${fieldClassName}`}>
            {REPORT_REASON_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Details (optional)</span>
          <textarea
            name="details"
            rows={3}
            maxLength={500}
            className={`resize-y py-2 ${fieldClassName}`}
          />
        </label>
        <div className="flex justify-end">
          <Button type="submit" variant="outline">
            Send report
          </Button>
        </div>
      </form>
    </details>
  )
}
