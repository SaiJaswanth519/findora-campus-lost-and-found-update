'use client'

import { Check, Share2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

type ShareItemButtonProps = {
  path: string
}

type ShareStatus = 'idle' | 'copied' | 'failed'

export function ShareItemButton({ path }: ShareItemButtonProps) {
  const [status, setStatus] = useState<ShareStatus>('idle')

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.origin).toString())
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
    window.setTimeout(() => setStatus('idle'), 2000)
  }

  return (
    <Button type="button" variant="outline" onClick={copyLink}>
      {status === 'copied' ? (
        <Check aria-hidden="true" className="size-4" />
      ) : (
        <Share2 aria-hidden="true" className="size-4" />
      )}
      <span aria-live="polite">
        {status === 'copied' ? 'Link copied' : status === 'failed' ? 'Copy failed' : 'Copy link'}
      </span>
    </Button>
  )
}
