import Link from 'next/link'
import { updateProfileAction } from '@/app/actions'
import { Button } from '@/components/ui/button'

const STATUS_MESSAGES: Record<string, string | undefined> = {
  saved: 'Profile saved.',
  'invalid-name': 'Full name must be 80 characters or fewer.',
  'invalid-phone': 'Enter a phone number with 7 to 15 digits.',
  error: 'Your profile could not be saved. Please try again.',
}

const fieldClassName =
  'h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

type ProfileFormProps = {
  email: string
  fullName: string
  phone: string
  sharePhone: boolean
  campusName: string | null
  status: string | undefined
}

export function ProfileForm({
  email,
  fullName,
  phone,
  sharePhone,
  campusName,
  status,
}: ProfileFormProps) {
  const message = status ? STATUS_MESSAGES[status] : undefined

  return (
    <div className="flex flex-col gap-6 rounded-3xl border border-border bg-card p-6 sm:p-8">
      {message ? (
        <p
          role="status"
          className="rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground"
        >
          {message}
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Email</span>
        <p className="rounded-xl border border-border bg-muted px-3 py-2.5 text-sm text-muted-foreground">
          {email || 'No email on this account'}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Campus</span>
        <p className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted px-3 py-2.5 text-sm text-muted-foreground">
          {campusName ?? 'No campus selected'}
          <Link href="/community" className="font-medium text-primary underline-offset-4 hover:underline">
            Change campus
          </Link>
        </p>
      </div>

      <form action={updateProfileAction} className="flex flex-col gap-6">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Full name</span>
          <input
            type="text"
            name="full_name"
            autoComplete="name"
            maxLength={80}
            defaultValue={fullName}
            placeholder="Alex Johnson"
            className={fieldClassName}
          />
          <span className="text-xs text-muted-foreground">Shown on your profile dashboard.</span>
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Phone number</span>
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            defaultValue={phone}
            placeholder="+1 555 010 2030"
            className={fieldClassName}
          />
          <span className="text-xs text-muted-foreground">
            Optional. Used only when you choose to share it on your posts.
          </span>
        </label>

        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="share_phone"
            defaultChecked={sharePhone}
            className="mt-1 size-4 accent-primary"
          />
          <span className="flex flex-col gap-1">
            <span className="text-sm font-medium">Share my phone number with people in my campus</span>
            <span className="text-sm text-muted-foreground">
              Shared only on item pages, and only to signed-in members of the same campus.
            </span>
          </span>
        </label>

        <div className="flex justify-end">
          <Button type="submit">Save profile</Button>
        </div>
      </form>
    </div>
  )
}
