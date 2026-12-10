import { selectCommunityAction } from '@/app/actions'
import { Button } from '@/components/ui/button'
import type { Community } from '@/lib/items'

type CampusOnboardingProps = {
  communities: Community[]
}

export function CampusOnboarding({ communities }: CampusOnboardingProps) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
          Welcome
        </p>
        <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          Choose your campus
        </h1>
        <p className="text-pretty text-muted-foreground">
          You will see lost and found items from your campus first. You can
          switch communities later.
        </p>
      </div>

      {communities.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-5 text-muted-foreground">
          No campuses are available yet. Please check back soon.
        </p>
      ) : (
        <form action={selectCommunityAction} className="flex flex-col gap-6">
          <fieldset className="grid gap-3">
            <legend className="sr-only">Campus</legend>
            {communities.map((community) => (
              <label
                key={community.id}
                className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-muted-foreground has-[:checked]:border-primary has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50"
              >
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="font-semibold">{community.name}</span>
                  <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    {community.kind.replace('_', ' ')}
                  </span>
                </span>
                <input
                  type="radio"
                  name="community_id"
                  value={community.id}
                  required
                  className="size-4 shrink-0 accent-[var(--primary)]"
                />
              </label>
            ))}
          </fieldset>
          <Button type="submit" size="lg" className="h-11 w-full sm:w-fit sm:px-6">
            Continue
          </Button>
        </form>
      )}
    </main>
  )
}
