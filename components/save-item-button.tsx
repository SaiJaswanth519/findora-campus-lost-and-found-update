import { Bookmark } from 'lucide-react'
import { toggleSaveItemAction } from '@/app/actions'
import { Button } from '@/components/ui/button'

type SaveItemButtonProps = {
  itemId: string
  isSaved: boolean
}

export function SaveItemButton({ itemId, isSaved }: SaveItemButtonProps) {
  return (
    <form action={toggleSaveItemAction}>
      <input type="hidden" name="id" value={itemId} />
      <input type="hidden" name="intent" value={isSaved ? 'unsave' : 'save'} />
      <Button type="submit" variant={isSaved ? 'secondary' : 'outline'} aria-pressed={isSaved}>
        <Bookmark aria-hidden="true" className={`size-4 ${isSaved ? 'fill-current' : ''}`} />
        {isSaved ? 'Saved' : 'Save item'}
      </Button>
    </form>
  )
}
