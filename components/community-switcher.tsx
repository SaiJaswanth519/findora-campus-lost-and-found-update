import { selectCommunityAction } from '@/app/actions'
import { Button } from '@/components/ui/button'
import type { Community } from '@/lib/items'

type CommunitySwitcherProps = {
  communities: Community[]
  currentId: string
}

export function CommunitySwitcher({ communities, currentId }: CommunitySwitcherProps) {
  if (communities.length < 2) return null

  return (
    <form action={selectCommunityAction} className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
        Community
        <select
          name="community_id"
          defaultValue={currentId}
          className="h-10 min-w-56 rounded-xl border border-input bg-card px-3 font-sans text-sm normal-case tracking-normal text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {communities.map((community) => (
            <option key={community.id} value={community.id}>
              {community.name}
            </option>
          ))}
        </select>
      </label>
      <Button type="submit" variant="outline" className="h-10">
        Switch
      </Button>
    </form>
  )
}
